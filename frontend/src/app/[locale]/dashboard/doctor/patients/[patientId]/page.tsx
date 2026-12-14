import React from "react";
import { redirect } from "next/navigation";
import { requireDoctorPage } from "@/lib/auth/require-doctor-page";
import { fetchPatientRecord } from "@/lib/doctor/patient-record-data"
import { firstParam } from "@/lib/doctor/search";
import {
  DoctorPatientRecordClient,
  type PatientRecordProfile,
  type PatientMedicalHistoryItem,
} from "@/components/doctors/patients/DoctorPatientRecordClient";

export default async function DoctorPatientRecordPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; patientId: string }>;
  searchParams: Promise<{ appointmentId?: string | string[] }>;
}) {
  const { locale, patientId } = await params;
  const sp = await searchParams;
  const { supabase, user } = await requireDoctorPage(locale);

  // malformed id / not this doctor's patient / invisible profile -> back to the list (same answer for all, nothing is revealed);
  // any database error THROWS (a failed history query must never look like "no history")
  const result = await fetchPatientRecord(supabase, user.id, patientId, firstParam(sp.appointmentId));
  if (result.status === "not_found") redirect(`/${locale}/dashboard/doctor/patients`);

  return (
    <DoctorPatientRecordClient
      patient={result.patient as PatientRecordProfile}
      history={result.history as unknown as PatientMedicalHistoryItem[]}
      appointmentId={result.appointmentId}
    />
  );
}
