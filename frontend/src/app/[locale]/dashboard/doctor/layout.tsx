import React from "react";
import { requireDoctorPage } from "@/lib/auth/require-doctor-page"
import { DoctorShell } from "@/components/doctors/doctordashboard/DoctorShell";
import type { DoctorSidebarProfile } from "@/components/doctors/doctordashboard/DoctorSidebar";

export default async function DoctorDashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  // ONE cached lookup shared with the page (it used to run its own getUser + doctors query again)
  const { user, profile, doctor } = await requireDoctorPage(locale);

  const doctorProfile: DoctorSidebarProfile = {
    id: user.id,
    email: user.email ?? "",
    fullName: profile.full_name,
    fullNameEn: profile.full_name_en,
    avatarUrl: profile.avatar_url,
    specialty: doctor.specialty,
    specialtyEn: doctor.specialty_en,
    consultationFee: doctor.consultation_fee,
    isActive: doctor.is_active,
  };

  return (
    <DoctorShell doctor={doctorProfile} serverNow={new Date().toISOString()}>
      {children}
    </DoctorShell>
  );
}
