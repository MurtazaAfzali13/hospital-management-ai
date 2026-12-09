import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DoctorOverviewClient } from "@/components/doctors/overview/DoctorOverviewClient";
import type {
  DoctorAnalyticsData,
  DashboardAppointmentItem,
} from "@/components/doctors/overview/types";

export default async function DoctorDashboardPage({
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
    .select("full_name, full_name_en, role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "doctor") {
    redirect(`/${locale}/dashboard/patient`);
  }

  const doctorName =
    locale === "en" && profile.full_name_en
      ? profile.full_name_en
      : profile.full_name;

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  const [analyticsRes, todayRes, recentRes] = await Promise.all([
    supabase.rpc("get_doctor_analytics", { p_range: "month" }),
    supabase
      .from("appointments")
      .select(
        `
        id,
        patient_id,
        appointment_time,
        status,
        reason,
        patient:profiles!appointments_patient_id_fkey(full_name, full_name_en, phone, avatar_url)
      `
      )
      .eq("doctor_id", user.id)
      .gte("appointment_time", startOfToday.toISOString())
      .lte("appointment_time", endOfToday.toISOString())
      .in("status", ["pending", "in_progress"])
      .order("appointment_time", { ascending: true })
      .limit(6),
    supabase
      .from("appointments")
      .select(
        `
        id,
        patient_id,
        appointment_time,
        status,
        reason,
        patient:profiles!appointments_patient_id_fkey(full_name, full_name_en, phone, avatar_url)
      `
      )
      .eq("doctor_id", user.id)
      .order("appointment_time", { ascending: false })
      .limit(5),
  ]);

  const defaultAnalytics: DoctorAnalyticsData = {
    range: "month",
    kpis: {
      total_appointments: 0,
      completed_appointments: 0,
      pending_appointments: 0,
      in_progress_appointments: 0,
      no_show_appointments: 0,
      total_revenue: 0,
      unpaid_amount: 0,
    },
    series: [],
  };

  const initialAnalytics =
    (analyticsRes.data as DoctorAnalyticsData | null) ?? defaultAnalytics;

  return (
    <DoctorOverviewClient
      doctorId={user.id}
      doctorName={doctorName}
      initialAnalytics={initialAnalytics}
      todayAppointments={
        (todayRes.data as unknown as DashboardAppointmentItem[]) ?? []
      }
      recentAppointments={
        (recentRes.data as unknown as DashboardAppointmentItem[]) ?? []
      }
    />
  );
}