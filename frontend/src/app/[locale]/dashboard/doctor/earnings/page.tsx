import React from "react";
import { requireDoctorPage } from "@/lib/auth/require-doctor-page";
import { fetchEarningsPage, parseEarningsQuery } from "@/lib/doctor/earnings-list"
import { DoctorEarningsClient } from "@/components/doctors/earnings/DoctorEarningsClient";

export default async function DoctorEarningsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const { supabase, doctor } = await requireDoctorPage(locale);

  // rows (paged) + whole-history KPIs, both from the database; a failure throws -> error.tsx
  const data = await fetchEarningsPage(supabase, parseEarningsQuery(sp));

  return <DoctorEarningsClient defaultFee={doctor.consultation_fee} {...data} />;
}
