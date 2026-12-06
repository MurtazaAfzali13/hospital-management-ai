import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  AppointmentsListClient,
  type PatientAppointmentItem,
} from "@/components/patient/AppointmentsListClient";

interface PatientAppointmentsPageProps {
  params: Promise<{ locale: string }>;
}

export default async function PatientAppointmentsPage({
  params,
}: PatientAppointmentsPageProps) {
  const { locale } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  const { data: rawAppointments } = await supabase
    .from("appointments")
    .select(
      `
      id,
      appointment_time,
      status,
      reason,
      doctors (
        specialty,
        specialty_en,
        consultation_fee,
        profiles (
          full_name,
          full_name_en
        )
      )
    `
    )
    .eq("patient_id", user.id)
    .order("appointment_time", { ascending: false });

  const formatted: PatientAppointmentItem[] = (rawAppointments ?? []).map(
    (app: any) => {
      const docProfile = app.doctors?.profiles;
      return {
        id: app.id,
        appointment_time: app.appointment_time,
        status: app.status,
        reason: app.reason,
        doctor_name:
          locale === "en" && docProfile?.full_name_en
            ? docProfile.full_name_en
            : docProfile?.full_name ?? "",
        doctor_specialty:
          locale === "en" && app.doctors?.specialty_en
            ? app.doctors.specialty_en
            : app.doctors?.specialty ?? "",
        consultation_fee: Number(app.doctors?.consultation_fee ?? 0),
      };
    }
  );

  return (
    <AppointmentsListClient
      patientId={user.id}
      initialAppointments={formatted}
    />
  );
}