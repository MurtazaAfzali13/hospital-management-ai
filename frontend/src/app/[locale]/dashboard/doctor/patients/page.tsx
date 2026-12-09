import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  DoctorPatientsClient,
  type DoctorPatientListItem,
} from "@/components/doctors/patients/DoctorPatientsClient";

export default async function DoctorPatientsPage({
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

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "doctor") {
    redirect(`/${locale}/dashboard/patient`);
  }

  const { data: appointments } = await supabase
    .from("appointments")
    .select(
      `
      patient_id,
      appointment_time,
      patient:profiles!appointments_patient_id_fkey (
        id,
        full_name,
        full_name_en,
        phone,
        age,
        gender,
        avatar_url
      )
    `
    )
    .eq("doctor_id", user.id)
    .order("appointment_time", { ascending: false });

  const map = new Map<string, DoctorPatientListItem>();

  for (const row of (appointments ?? []) as any[]) {
    const patientRaw = Array.isArray(row.patient) ? row.patient[0] : row.patient;
    if (!patientRaw?.id) continue;

    const existing = map.get(patientRaw.id);
    if (existing) {
      existing.totalVisits += 1;
      if (
        new Date(row.appointment_time).getTime() >
        new Date(existing.lastVisit).getTime()
      ) {
        existing.lastVisit = row.appointment_time;
      }
    } else {
      map.set(patientRaw.id, {
        id: patientRaw.id,
        full_name: patientRaw.full_name,
        full_name_en: patientRaw.full_name_en ?? null,
        phone: patientRaw.phone ?? null,
        age: patientRaw.age ?? null,
        gender: patientRaw.gender ?? null,
        avatar_url: patientRaw.avatar_url ?? null,
        totalVisits: 1,
        lastVisit: row.appointment_time,
      });
    }
  }

  const patients = Array.from(map.values()).sort(
    (a, b) =>
      new Date(b.lastVisit).getTime() - new Date(a.lastVisit).getTime()
  );

  return <DoctorPatientsClient patients={patients} />;
}
