import type { SupabaseClient } from "@supabase/supabase-js";
import { isUuid } from "@/lib/doctor/search";

export const RECORD_HISTORY_LIMIT = 200;

export interface PatientRecordProfile {
  id: string; full_name: string; full_name_en: string | null; phone: string | null;
  age: number | null; gender: string | null; avatar_url: string | null; address: string | null;
}
export interface PatientMedicalHistoryItem {
  id: string; appointment_id: string | null; symptoms: string | null; diagnosis: string; notes: string | null;
  created_at: string; medications: Array<Record<string, unknown>>;
}
export type PatientRecordResult =
  | { status: "ok"; patient: PatientRecordProfile; history: PatientMedicalHistoryItem[]; appointmentId: string | null }
  | { status: "not_found" };

/**
 * Everything the patient-record page needs, in ONE parallel round of 4 queries (it used to be 4 sequential round trips).
 * Authorisation does not rely on this code alone: RLS already refuses profiles / records of unrelated patients.
 *   not_found  = malformed id, or this doctor has no NON-cancelled appointment with the patient (same rule as the patients list
 *                and as record creation), or the profile is not visible
 *   throws     = any database error (a failed history query must never look like "no history")
 */
export async function fetchPatientRecord(
  supabase: SupabaseClient,
  doctorId: string,
  patientId: string,
  appointmentId: string | null | undefined
): Promise<PatientRecordResult> {
  if (!isUuid(patientId)) return { status: "not_found" };
  const apptId = isUuid(appointmentId) ? appointmentId : null;

  const [linkRes, patientRes, recordsRes, apptRes] = await Promise.all([
    supabase.from("doctor_patient_summary").select("id").eq("id", patientId).maybeSingle(),
    supabase.from("profiles").select("id, full_name, full_name_en, phone, age, gender, avatar_url, address").eq("id", patientId).maybeSingle(),
    supabase
      .from("medical_records")
      .select("id, appointment_id, symptoms, diagnosis, notes, created_at, prescriptions ( id, medications )")
      .eq("patient_id", patientId)
      .eq("doctor_id", doctorId)
      .order("created_at", { ascending: false })
      .limit(RECORD_HISTORY_LIMIT),
    apptId
      ? supabase.from("appointments").select("id").eq("id", apptId).eq("doctor_id", doctorId).eq("patient_id", patientId).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);

  for (const [name, res] of [["link", linkRes], ["profile", patientRes], ["records", recordsRes], ["appointment", apptRes]] as const) {
    if (res.error) throw new Error(`patient record ${name} query failed: ${res.error.code} ${res.error.message}`);
  }
  if (!linkRes.data || !patientRes.data) return { status: "not_found" };

  const p = patientRes.data as Record<string, unknown>;
  const history = ((recordsRes.data ?? []) as Array<Record<string, unknown>>).map((row) => {
    const rx = (Array.isArray(row.prescriptions) ? row.prescriptions[0] : row.prescriptions) as { medications?: unknown } | null | undefined;
    return {
      id: String(row.id),
      appointment_id: (row.appointment_id as string | null) ?? null,
      symptoms: (row.symptoms as string | null) ?? null,
      diagnosis: String(row.diagnosis ?? ""),
      notes: (row.notes as string | null) ?? null,
      created_at: String(row.created_at),
      medications: Array.isArray(rx?.medications) ? (rx!.medications as Array<Record<string, unknown>>) : [],
    };
  });

  return {
    status: "ok",
    appointmentId: (apptRes.data as { id: string } | null)?.id ?? null,
    patient: {
      id: String(p.id),
      full_name: String(p.full_name ?? ""),
      full_name_en: (p.full_name_en as string | null) ?? null,
      phone: (p.phone as string | null) ?? null,
      age: p.age === null || p.age === undefined ? null : Number(p.age),
      gender: (p.gender as string | null) ?? null,
      avatar_url: (p.avatar_url as string | null) ?? null,
      address: (p.address as string | null) ?? null,
    },
    history,
  };
}
