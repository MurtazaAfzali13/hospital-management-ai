import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  DoctorPatientRecordClient,
  type PatientRecordProfile,
  type PatientMedicalHistoryItem,
} from "@/components/doctors/patients/DoctorPatientRecordClient";

export default async function DoctorPatientRecordPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; patientId: string }>;
  searchParams: Promise<{ appointmentId?: string }>;
}) {
  const { locale, patientId } = await params;
  const { appointmentId } = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  const { data: doctorProfile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!doctorProfile || doctorProfile.role !== "doctor") {
    redirect(`/${locale}/dashboard/patient`);
  }

  // فقط مریضانی که با این داکتر نوبت داشته‌اند قابل مشاهده هستند
  const { data: linked } = await supabase
    .from("appointments")
    .select("id")
    .eq("doctor_id", user.id)
    .eq("patient_id", patientId)
    .limit(1)
    .maybeSingle();

  if (!linked) {
    redirect(`/${locale}/dashboard/doctor/patients`);
  }

  let verifiedAppointmentId: string | null = null;
  if (appointmentId) {
    const { data: ownedAppt } = await supabase
      .from("appointments")
      .select("id")
      .eq("id", appointmentId)
      .eq("doctor_id", user.id)
      .eq("patient_id", patientId)
      .maybeSingle();
    verifiedAppointmentId = ownedAppt?.id ?? null;
  }

  const [patientRes, recordsRes] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "id, full_name, full_name_en, phone, age, gender, avatar_url, address"
      )
      .eq("id", patientId)
      .single(),
    supabase
      .from("medical_records")
      .select(
        `
        id,
        appointment_id,
        symptoms,
        diagnosis,
        notes,
        created_at,
        prescriptions (
          id,
          medications
        )
      `
      )
      .eq("patient_id", patientId)
      .eq("doctor_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  if (!patientRes.data) {
    redirect(`/${locale}/dashboard/doctor/patients`);
  }

  const patient: PatientRecordProfile = {
    id: patientRes.data.id,
    full_name: patientRes.data.full_name,
    full_name_en: patientRes.data.full_name_en ?? null,
    phone: patientRes.data.phone ?? null,
    age: patientRes.data.age ?? null,
    gender: patientRes.data.gender ?? null,
    avatar_url: patientRes.data.avatar_url ?? null,
    address: patientRes.data.address ?? null,
  };

  const history: PatientMedicalHistoryItem[] = (recordsRes.data ?? []).map(
    (row: any) => {
      const rxRaw = Array.isArray(row.prescriptions)
        ? row.prescriptions[0]
        : row.prescriptions;
      return {
        id: row.id,
        appointment_id: row.appointment_id,
        symptoms: row.symptoms,
        diagnosis: row.diagnosis,
        notes: row.notes,
        created_at: row.created_at,
        medications: Array.isArray(rxRaw?.medications) ? rxRaw.medications : [],
      };
    }
  );

  return (
    <DoctorPatientRecordClient
      patient={patient}
      history={history}
      appointmentId={verifiedAppointmentId}
    />
  );
}
