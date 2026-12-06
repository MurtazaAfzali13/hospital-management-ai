import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  PatientBookingDashboard,
  type ActiveDoctor,
  type UpcomingAppointmentSummary,
} from "@/components/patient/PatientBookingDashboard";

interface PatientDashboardPageProps {
  params: Promise<{ locale: string }>;
}

export default async function PatientDashboardPage({
  params,
}: PatientDashboardPageProps) {
  const { locale } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  // 1. بررسی تکمیل بودن پروفایل مریض
  const { data: profile } = await supabase
    .from("profiles")
    .select("phone, tazkira_number")
    .eq("id", user.id)
    .single();

  const isProfileComplete = Boolean(
    profile?.phone?.trim() && profile?.tazkira_number?.trim()
  );

  // 2. خواندن داکتران فعال جوین‌شده با profiles
  const { data: doctorsRaw } = await supabase
    .from("doctors")
    .select(
      `
      id,
      specialty,
      specialty_en,
      consultation_fee,
      bio,
      bio_en,
      profiles!inner (
        full_name,
        full_name_en
      )
    `
    )
    .eq("is_active", true);

  const doctors: ActiveDoctor[] = (doctorsRaw ?? []).map((doc: any) => ({
    id: doc.id,
    full_name: doc.profiles?.full_name ?? "",
    full_name_en: doc.profiles?.full_name_en ?? null,
    specialty: doc.specialty,
    specialty_en: doc.specialty_en,
    consultation_fee: Number(doc.consultation_fee ?? 0),
    bio: doc.bio,
    bio_en: doc.bio_en,
  }));

  // 3. خواندن اسلات‌های رزروشده در ۷ روز آینده برای غیرفعال کردن آن‌ها در UI
  const nowIso = new Date().toISOString();
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 8);

  const { data: bookedSlotsRaw } = await supabase
    .from("appointments")
    .select("doctor_id, appointment_time")
    .gte("appointment_time", nowIso)
    .lte("appointment_time", nextWeek.toISOString())
    .not("status", "in", '("cancelled","no_show")');

  // 4. خواندن نوبت‌های همین مریض برای آمار و کارت نوبت پیش‌رو
  const { data: myAppointments } = await supabase
    .from("appointments")
    .select(
      `
      id,
      doctor_id,
      appointment_time,
      status,
      doctors (
        specialty,
        specialty_en,
        profiles (
          full_name,
          full_name_en
        )
      )
    `
    )
    .eq("patient_id", user.id)
    .order("appointment_time", { ascending: true });

  const allMine = myAppointments ?? [];
  const visitsCount = allMine.filter((a) => a.status === "completed").length;
  const upcomingList = allMine.filter(
    (a) =>
      (a.status === "pending" || a.status === "in_progress") &&
      new Date(a.appointment_time).getTime() >= Date.now()
  );
  const uniqueDoctors = new Set(allMine.map((a) => a.doctor_id)).size;

  let upcomingAppointment: UpcomingAppointmentSummary | null = null;
  if (upcomingList.length > 0) {
    const nextApp: any = upcomingList[0];
    const docProfile = nextApp.doctors?.profiles;
    upcomingAppointment = {
      id: nextApp.id,
      appointment_time: nextApp.appointment_time,
      status: nextApp.status,
      doctor_name:
        locale === "en" && docProfile?.full_name_en
          ? docProfile.full_name_en
          : docProfile?.full_name ?? "",
      doctor_specialty:
        locale === "en" && nextApp.doctors?.specialty_en
          ? nextApp.doctors.specialty_en
          : nextApp.doctors?.specialty ?? "",
    };
  }

  return (
    <PatientBookingDashboard
      doctors={doctors}
      bookedSlots={bookedSlotsRaw ?? []}
      isProfileComplete={isProfileComplete}
      upcomingAppointment={upcomingAppointment}
      stats={{
        visits: visitsCount,
        upcoming: upcomingList.length,
        doctorsSeen: uniqueDoctors,
      }}
    />
  );
}