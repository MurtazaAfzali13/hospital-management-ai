"use server";

import { revalidatePath } from "next/cache";
import { requireDoctor } from "@/lib/auth/require-doctor";
import { mapDbError, type ActionErrorKey } from "@/lib/doctor/db-errors";
import {
  ALLOWED_FROM,
  paymentInputSchema,
  round2,
  statusInputSchema,
  type DoctorAllowedStatus,
} from "@/lib/doctor/validation";

export type { DoctorAllowedStatus };
export type UpdateAppointmentStatusResult =
  | { success: true }
  | { success: false; errorKey: ActionErrorKey };
export type RecordPaymentResult =
  | { success: true; paymentId: string; amount: number; paidAt: string }
  | { success: false; errorKey: ActionErrorKey };

const fail = (errorKey: ActionErrorKey) => ({ success: false as const, errorKey });

function revalidateDoctorPages(extra: string[] = []) {
  revalidatePath("/[locale]/dashboard/doctor", "page");
  revalidatePath("/[locale]/dashboard/doctor/appointments", "page");
  for (const path of extra) revalidatePath(path, "page");
}

export async function updateAppointmentStatus(
  appointmentId: string,
  nextStatus: DoctorAllowedStatus
): Promise<UpdateAppointmentStatusResult> {
  // 1. validate at RUNTIME (TypeScript types do not exist for a raw POST)
  const parsed = statusInputSchema.safeParse({ appointmentId, nextStatus });
  if (!parsed.success) return fail("invalidInput");

  // 2. auth + role; doctor_id comes ONLY from the session
  const ctx = await requireDoctor();
  if (!ctx) return fail("unauthorized");
  const { supabase, user } = ctx;

  // 3. conditional update: owner + allowed source state, and we CHECK that a row was changed
  //    (updated_at is maintained by the database trigger)
  const { data, error } = await supabase
    .from("appointments")
    .update({ status: parsed.data.nextStatus })
    .eq("id", parsed.data.appointmentId)
    .eq("doctor_id", user.id)
    .in("status", [...ALLOWED_FROM[parsed.data.nextStatus]])
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("updateAppointmentStatus:", error.code, error.message);
    return fail(mapDbError(error));
  }

  if (!data) {
    // 0 rows: either it is not this doctor's appointment, or the current state does not allow the move
    const { data: current } = await supabase
      .from("appointments")
      .select("status")
      .eq("id", parsed.data.appointmentId)
      .eq("doctor_id", user.id)
      .maybeSingle();
    return fail(current ? "invalidTransition" : "notFound");
  }

  revalidateDoctorPages();
  return { success: true };
}

export async function recordAppointmentPayment(
  appointmentId: string,
  customAmount?: number
): Promise<RecordPaymentResult> {
  // an explicit but invalid amount is REJECTED (never silently replaced by the default fee)
  const parsed = paymentInputSchema.safeParse({
    appointmentId,
    customAmount: customAmount === null ? undefined : customAmount,
  });
  if (!parsed.success) {
    const amountIssue = parsed.error.issues.some((i) => i.path[0] === "customAmount");
    return fail(amountIssue ? "invalidAmount" : "invalidInput");
  }

  const ctx = await requireDoctor();
  if (!ctx) return fail("unauthorized");
  const { supabase, user } = ctx;

  // the appointment must be this doctor's, and billable
  const { data: appointment, error: apptError } = await supabase
    .from("appointments")
    .select("id, patient_id, status")
    .eq("id", parsed.data.appointmentId)
    .eq("doctor_id", user.id)
    .maybeSingle();
  if (apptError) {
    console.error("recordAppointmentPayment/appointment:", apptError.code, apptError.message);
    return fail(mapDbError(apptError));
  }
  if (!appointment) return fail("notFound");
  if (appointment.status !== "in_progress" && appointment.status !== "completed") return fail("notBillable");

  // never touch a payment that is already settled
  const { data: existing, error: existingError } = await supabase
    .from("payments")
    .select("id, status, amount")
    .eq("appointment_id", appointment.id)
    .maybeSingle();
  if (existingError) {
    console.error("recordAppointmentPayment/existing:", existingError.code, existingError.message);
    return fail(mapDbError(existingError));
  }
  if (existing?.status === "paid") return fail("alreadyPaid");
  if (existing?.status === "refunded") return fail("ruleViolated");

  // amount: explicit > amount already on the unpaid row > doctor's current fee
  let amount = parsed.data.customAmount;
  if (amount === undefined && existing) amount = Number(existing.amount);
  if (amount === undefined) {
    const { data: doctor, error: feeError } = await supabase
      .from("doctors").select("consultation_fee").eq("id", user.id).maybeSingle();
    if (feeError || !doctor) return fail("saveFailed");
    amount = Number(doctor.consultation_fee ?? 0);
  }
  amount = round2(amount);

  // paid_at is NOT sent: the database sets it (server clock)
  const { data: saved, error: payError } = await supabase
    .from("payments")
    .upsert(
      {
        appointment_id: appointment.id,
        patient_id: appointment.patient_id,
        doctor_id: user.id,
        amount,
        status: "paid",
      },
      { onConflict: "appointment_id" }
    )
    .select("id, amount, paid_at")
    .single();

  if (payError || !saved) {
    console.error("recordAppointmentPayment/upsert:", payError?.code, payError?.message);
    return fail(payError ? mapDbError(payError, { rls: "notFound" }) : "saveFailed");
  }

  revalidateDoctorPages(["/[locale]/dashboard/doctor/earnings"]);
  return { success: true, paymentId: saved.id as string, amount: Number(saved.amount), paidAt: saved.paid_at as string };
}
