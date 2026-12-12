import React from "react";
import { requireDoctorPage } from "@/lib/auth/require-doctor-page";
import { normalizeAppointmentRows } from "@/lib/doctor/appointments-rows";
import {
  DoctorAppointmentsClient,
  type DoctorAppointmentRow,
} from "@/components/doctors/appointments/DoctorAppointmentsClient";

export default async function DoctorAppointmentsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  // role is verified here too (it used to be checked only by the layout, which is not a security boundary)
  const { supabase, user, doctor } = await requireDoctorPage(locale);

  const { data, error } = await supabase
    .from("appointments")
    .select(
      `
      id, patient_id, appointment_time, status, reason,
      patient:profiles!appointments_patient_id_fkey ( id, full_name, full_name_en, phone, age, gender, avatar_url ),
      payment:payments ( id, amount, status, paid_at )
    `
    )
    .eq("doctor_id", user.id)
    .order("appointment_time", { ascending: true });

  // a failed query must NOT look like "no appointments": throw -> error.tsx with a retry button
  if (error) throw new Error(`appointments query failed: ${error.code} ${error.message}`);

  return (
    <DoctorAppointmentsClient
      doctorId={user.id}
      initialAppointments={normalizeAppointmentRows(data) as DoctorAppointmentRow[]}
      defaultFee={doctor.consultation_fee}
    />
  );
}
