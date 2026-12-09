import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  DoctorSettingsClient,
  type DoctorSettingsData,
} from "@/components/doctors/settings/DoctorSettingsClient";

export default async function DoctorSettingsPage({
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

  const { data: doctor, error } = await supabase
    .from("doctors")
    .select(
      `
      consultation_fee,
      specialty,
      specialty_en,
      bio,
      bio_en,
      is_active,
      profiles!inner (
        full_name,
        full_name_en,
        role,
        avatar_url
      )
    `
    )
    .eq("id", user.id)
    .single();

  const profile = Array.isArray(doctor?.profiles)
    ? doctor.profiles[0]
    : doctor?.profiles;

  if (error || !doctor || !profile || profile.role !== "doctor") {
    redirect(`/${locale}/dashboard/patient`);
  }

  const initial: DoctorSettingsData = {
    email: user.email ?? "",
    fullName: profile.full_name,
    fullNameEn: profile.full_name_en ?? null,
    avatarUrl: profile.avatar_url ?? null,
    consultationFee: Number(doctor.consultation_fee ?? 0),
    specialty: doctor.specialty,
    specialtyEn: doctor.specialty_en ?? "",
    bio: doctor.bio ?? "",
    bioEn: doctor.bio_en ?? "",
    isActive: doctor.is_active,
  };

  return <DoctorSettingsClient initial={initial} />;
}
