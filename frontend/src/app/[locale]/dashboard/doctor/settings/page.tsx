import React from "react";
import { requireDoctorPage } from "@/lib/auth/require-doctor-page";
import { DoctorSettingsClient, type DoctorSettingsData } from "@/components/doctors/settings/DoctorSettingsClient";

export default async function DoctorSettingsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { user, profile, doctor } = await requireDoctorPage(locale);   // no second doctors query: the gate already loaded it

  const initial: DoctorSettingsData = {
    email: user.email ?? "",
    fullName: profile.full_name,
    fullNameEn: profile.full_name_en,
    avatarUrl: profile.avatar_url,
    consultationFee: doctor.consultation_fee,
    specialty: doctor.specialty,
    specialtyEn: doctor.specialty_en ?? "",
    bio: doctor.bio ?? "",
    bioEn: doctor.bio_en ?? "",
    isActive: doctor.is_active,
  };

  return <DoctorSettingsClient initial={initial} />;
}
