import React from "react";
import { redirect } from "next/navigation";
import { getDoctorAccess } from "@/lib/auth/require-doctor"
import { fetchOverviewData } from "@/lib/doctor/overview-data";
import { DoctorOverviewClient } from "@/components/doctors/overview/DoctorOverviewClient";
import type { DoctorAnalyticsData } from "@/components/doctors/overview/types";

const EMPTY_ANALYTICS: DoctorAnalyticsData = {
  range: "month",
  kpis: {
    total_appointments: 0, completed_appointments: 0, pending_appointments: 0,
    in_progress_appointments: 0, no_show_appointments: 0, total_revenue: 0, unpaid_amount: 0,
  },
  series: [],
};

export default async function DoctorDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  // layouts are not a security boundary: every page checks again (cached per request, so it costs nothing extra)
  const access = await getDoctorAccess();
  if (access.status === "unauthenticated") redirect(`/${locale}/login`);
  if (access.status === "not_doctor") redirect(`/${locale}/dashboard/patient`);
  if (access.status === "error") throw new Error("doctor lookup failed");   // -> error.tsx, NOT a redirect

  const { supabase, user, profile } = access;
  const doctorName = locale === "en" && profile.full_name_en ? profile.full_name_en : profile.full_name;

  const now = new Date();
  const data = await fetchOverviewData(supabase, user.id, "month", now);   // same code + same clinic-day bounds as the client

  return (
    <DoctorOverviewClient
      doctorId={user.id}
      doctorName={doctorName}
      initialAnalytics={data.analytics ?? EMPTY_ANALYTICS}
      todayAppointments={data.today ?? []}
      recentAppointments={data.recent ?? []}
      serverNow={now.toISOString()}
      initialLoadFailed={data.failed.length > 0}
    />
  );
}
