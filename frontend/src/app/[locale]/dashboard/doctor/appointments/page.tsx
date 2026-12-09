import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  DoctorAppointmentsClient,
  type DoctorAppointmentRow,
} from "@/components/doctors/appointments/DoctorAppointmentsClient";

export default async function DoctorAppointmentsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  const [doctorRes, appointmentsRes] = await Promise.all([
    supabase
      .from("doctors")
      .select("consultation_fee")
      .eq("id", user.id)
      .single(),
    supabase
      .from("appointments")
      .select(
        `
        id,
        patient_id,
        appointment_time,
        status,
        reason,
        patient:profiles!appointments_patient_id_fkey (
          id,
          full_name,
          full_name_en,
          phone,
          age,
          gender,
          avatar_url
        ),
        payment:payments (
          id,
          amount,
          status,
          paid_at
        )
      `
      )
      .eq("doctor_id", user.id)
      .order("appointment_time", { ascending: true }),
  ]);

  const formatted: DoctorAppointmentRow[] = (appointmentsRes.data ?? []).map(
    (row: any) => ({
      id: row.id,
      patient_id: row.patient_id,
      appointment_time: row.appointment_time,
      status: row.status,
      reason: row.reason,
      patient: Array.isArray(row.patient) ? row.patient[0] ?? null : row.patient,
      payment: Array.isArray(row.payment) ? row.payment[0] ?? null : row.payment,
    })
  );

  return (
    <DoctorAppointmentsClient
      doctorId={user.id}
      initialAppointments={formatted}
      defaultFee={Number(doctorRes.data?.consultation_fee ?? 0)}
    />
  );
}