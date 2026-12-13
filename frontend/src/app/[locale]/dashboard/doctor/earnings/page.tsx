import React from "react";
import { requireDoctorPage } from "@/lib/auth/require-doctor-page";
import { buildEarningRows, type EarningsAppointment } from "@/lib/doctor/earnings-rows";
import { DoctorEarningsClient } from "@/components/doctors/earnings/DoctorEarningsClient";

export default async function DoctorEarningsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { supabase, user, doctor } = await requireDoctorPage(locale);

  // ONE query (every payment belongs to one of this doctor's appointments, so the separate payments query was redundant)
  const { data, error } = await supabase
    .from("appointments")
    .select(
      `
      id, appointment_time, status,
      patient:profiles!appointments_patient_id_fkey ( full_name, full_name_en, phone ),
      payment:payments ( id, amount, status, paid_at )
    `
    )
    .eq("doctor_id", user.id)
    .order("appointment_time", { ascending: false });

  if (error) throw new Error(`earnings query failed: ${error.code} ${error.message}`);

  const defaultFee = doctor.consultation_fee;
  const rows = buildEarningRows((data ?? []) as unknown as EarningsAppointment[], defaultFee);

  return <DoctorEarningsClient initialRows={rows} defaultFee={defaultFee} />;
}
