import React from "react";
import { requireDoctorPage } from "@/lib/auth/require-doctor-page";
import { fetchAppointmentsPage, parseAppointmentsQuery } from "@/lib/doctor/appointments-list";
import { DoctorAppointmentsClient } from "@/components/doctors/appointments/DoctorAppointmentsClient";

export default async function DoctorAppointmentsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const { supabase, user, doctor } = await requireDoctorPage(locale);

  // range / status / search / page come from the URL (validated); filtering, ordering and paging run in the database
  const data = await fetchAppointmentsPage(supabase, parseAppointmentsQuery(sp));

  return <DoctorAppointmentsClient doctorId={user.id} defaultFee={doctor.consultation_fee} {...data} />;
}
