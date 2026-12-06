"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const bookAppointmentSchema = z.object({
  doctor_id: z.string().uuid("invalidInput"),
  appointment_time: z.string().datetime("invalidInput"),
  reason: z.string().trim().max(500).optional().nullable(),
});

export interface BookAppointmentResult {
  success: boolean;
  errorKey?: string;
}

export async function bookAppointment(
  locale: string,
  input: {
    doctor_id: string;
    appointment_time: string;
    reason?: string;
  }
): Promise<BookAppointmentResult> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, errorKey: "unauthorized" };
  }

  // 1. بررسی تکمیل بودن پروفایل مریض (تلفن و تذکره)
  const { data: profile } = await supabase
    .from("profiles")
    .select("phone, tazkira_number")
    .eq("id", user.id)
    .single();

  if (!profile?.phone?.trim() || !profile?.tazkira_number?.trim()) {
    return { success: false, errorKey: "profileIncomplete" };
  }

  // 2. اعتبارسنجی ورودی‌ها با Zod
  const parsed = bookAppointmentSchema.safeParse({
    doctor_id: input.doctor_id,
    appointment_time: input.appointment_time,
    reason: input.reason || null,
  });

  if (!parsed.success) {
    return { success: false, errorKey: "invalidInput" };
  }

  // 3. جلوگیری از رزرو در زمان گذشته
  const selectedDate = new Date(parsed.data.appointment_time);
  if (selectedDate.getTime() <= Date.now()) {
    return { success: false, errorKey: "pastTime" };
  }

  // 4. ثبت نوبت در جدول appointments
  const { error } = await supabase.from("appointments").insert({
    patient_id: user.id,
    doctor_id: parsed.data.doctor_id,
    appointment_time: parsed.data.appointment_time,
    status: "pending",
    reason: parsed.data.reason || null,
  });

  if (error) {
    // خطای Unique Constraint (دوبل‌بوکینگ)
    if (error.code === "23505") {
      return { success: false, errorKey: "alreadyBooked" };
    }
    console.error("Booking error:", error);
    return { success: false, errorKey: "generic" };
  }

  revalidatePath(`/${locale}/dashboard/patient`);
  revalidatePath(`/${locale}/dashboard/patient/appointments`);

  return { success: true };
}

export async function cancelAppointment(
  locale: string,
  appointmentId: string
): Promise<{ success: boolean }> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { success: false };

  const { error } = await supabase
    .from("appointments")
    .update({
      status: "cancelled",
      updated_at: new Date().toISOString(),
    })
    .eq("id", appointmentId)
    .eq("patient_id", user.id)
    .eq("status", "pending");

  if (error) {
    console.error("Cancel appointment error:", error);
    return { success: false };
  }

  revalidatePath(`/${locale}/dashboard/patient`);
  revalidatePath(`/${locale}/dashboard/patient/appointments`);
  return { success: true };
}