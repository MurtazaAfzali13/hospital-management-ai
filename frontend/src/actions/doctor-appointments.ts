"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type DoctorAllowedStatus = "in_progress" | "completed" | "no_show";

export async function updateAppointmentStatus(
  appointmentId: string,
  nextStatus: DoctorAllowedStatus
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "unauthorized" };
  }

  // فقط نوبت‌های متعلق به همین داکتر قابل ویرایش هستند
  const { error } = await supabase
    .from("appointments")
    .update({
      status: nextStatus,
      updated_at: new Date().toISOString(),
    })
    .eq("id", appointmentId)
    .eq("doctor_id", user.id);

  if (error) {
    console.error("updateAppointmentStatus error:", error.message);
    return { success: false, error: error.message };
  }

  revalidatePath("/[locale]/dashboard/doctor", "page");
  revalidatePath("/[locale]/dashboard/doctor/appointments", "page");

  return { success: true };
}

export async function recordAppointmentPayment(
  appointmentId: string,
  customAmount?: number
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "unauthorized" };
  }

  // ۱. دریافت اطلاعات نوبت و اطمینان از مالکیت داکتر
  const { data: appointment, error: apptError } = await supabase
    .from("appointments")
    .select("id, patient_id, doctor_id")
    .eq("id", appointmentId)
    .eq("doctor_id", user.id)
    .single();

  if (apptError || !appointment) {
    return { success: false, error: "appointment_not_found" };
  }

  // ۲. تعیین مبلغ (از ورودی یا consultation_fee پیش‌فرض داکتر)
  let finalAmount = customAmount;
  if (finalAmount === undefined || Number.isNaN(finalAmount) || finalAmount < 0) {
    const { data: doctor } = await supabase
      .from("doctors")
      .select("consultation_fee")
      .eq("id", user.id)
      .single();

    finalAmount = Number(doctor?.consultation_fee ?? 0);
  }

  // ۳. ثبت یا آپدیت پرداخت با وضعیت paid و زمان پرداخت NOW()
  const { error: payError } = await supabase.from("payments").upsert(
    {
      appointment_id: appointment.id,
      patient_id: appointment.patient_id,
      doctor_id: user.id,
      amount: finalAmount,
      status: "paid",
      paid_at: new Date().toISOString(),
    },
    { onConflict: "appointment_id" }
  );

  if (payError) {
    console.error("recordAppointmentPayment error:", payError.message);
    return { success: false, error: payError.message };
  }

  revalidatePath("/[locale]/dashboard/doctor", "page");
  revalidatePath("/[locale]/dashboard/doctor/appointments", "page");
  revalidatePath("/[locale]/dashboard/doctor/earnings", "page");

  return { success: true, amount: finalAmount };
}