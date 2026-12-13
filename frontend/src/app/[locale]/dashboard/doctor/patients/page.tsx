import React from "react";
import { requireDoctorPage } from "@/lib/auth/require-doctor-page";
import { fetchPatientsPage } from "@/lib/doctor/patients-data";
import { DoctorPatientsClient } from "@/components/doctors/patients/DoctorPatientsClient";

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function DoctorPatientsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string | string[]; page?: string | string[] }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const { supabase } = await requireDoctorPage(locale);

  // search + ordering + counting + paging happen in the database (view doctor_patient_summary)
  const data = await fetchPatientsPage(supabase, { q: first(sp.q), page: first(sp.page) });

  return <DoctorPatientsClient {...data} />;
}
