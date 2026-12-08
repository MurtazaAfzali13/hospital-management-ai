import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DoctorShell } from "@/components/doctors/doctordashboard/DoctorShell"
import type { DoctorSidebarProfile } from "@/components/doctors/doctordashboard/DoctorSidebar"

export default async function DoctorDashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const supabase = await createClient();

  // ۱. بررسی احراز هویت سمت سرور
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  // ۲. خواندن اطلاعات کامل داکتر همراه با پروفایل (دقیقاً مشابه الگوی DoctorsPage)
  const { data: doctorData, error } = await supabase
    .from("doctors")
    .select(`
      id,
      specialty,
      specialty_en,
      consultation_fee,
      is_active,
      profiles!inner (
        id,
        full_name,
        full_name_en,
        avatar_url,
        role
      )
    `)
    .eq("id", user.id)
    .single();

  const profile = Array.isArray(doctorData?.profiles)
    ? doctorData.profiles[0]
    : doctorData?.profiles;

  // اگر کاربر داکتر نبود یا رکوردش در جدول doctors نبود
  if (error || !doctorData || !profile || profile.role !== "doctor") {
    console.error("Doctor layout fetch error:", error?.message);
    redirect(`/${locale}/dashboard/patient`);
  }

  const doctorProfile: DoctorSidebarProfile = {
    id: doctorData.id,
    email: user.email ?? "",
    fullName: profile.full_name,
    fullNameEn: profile.full_name_en ?? null,
    avatarUrl: profile.avatar_url ?? null,
    specialty: doctorData.specialty,
    specialtyEn: doctorData.specialty_en ?? null,
    consultationFee: Number(doctorData.consultation_fee ?? 0),
    isActive: doctorData.is_active,
  };

  return <DoctorShell doctor={doctorProfile}>{children}</DoctorShell>;
}