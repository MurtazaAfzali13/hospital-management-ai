"use server";

import { revalidatePath } from "next/cache";
import { requireDoctor } from "@/lib/auth/require-doctor";
import { mapDbError, type ActionErrorKey } from "@/lib/doctor/db-errors";
import { createRecordSchema, fieldErrorsFrom, type MedicationInput } from "@/lib/doctor/validation"

export type { MedicationInput };

export interface CreateMedicalRecordState {
  success: boolean;
  errorKey?: ActionErrorKey | "invalidAppointment";
  fieldErrors?: Record<string, string>;
  recordId?: string;
}

export async function createMedicalRecordAndPrescription(input: {
  patientId: string;
  appointmentId?: string | null;
  symptoms?: string | null;
  diagnosis: string;
  notes?: string | null;
  medications?: MedicationInput[];
}): Promise<CreateMedicalRecordState> {
  const ctx = await requireDoctor();
  if (!ctx) return { success: false, errorKey: "unauthorized" };
  const { supabase } = ctx;

  const parsed = createRecordSchema.safeParse({
    patientId: input.patientId,
    appointmentId: input.appointmentId || null,
    symptoms: input.symptoms || null,
    diagnosis: input.diagnosis,
    notes: input.notes || null,
    medications: input.medications ?? [],
  });
  if (!parsed.success) return { success: false, fieldErrors: fieldErrorsFrom(parsed.error) };

  const { patientId, appointmentId, symptoms, diagnosis, notes, medications } = parsed.data;

  const cleanedMeds = medications.map((m) => ({
    name: m.name,
    dosage: m.dosage,
    frequency: m.frequency,
    duration: m.duration,
    ...(m.instructions ? { instructions: m.instructions } : {}),
  }));

  // ONE database transaction: record + prescription are saved together or not at all.
  // doctor_id is auth.uid() inside the function; RLS verifies the doctor<->patient<->appointment links.
  const { data: recordId, error } = await supabase.rpc("create_medical_record_with_prescription", {
    p_patient_id: patientId,
    p_appointment_id: appointmentId ?? null,
    p_symptoms: symptoms ?? null,
    p_diagnosis: diagnosis,
    p_notes: notes ?? null,
    p_medications: cleanedMeds,
  });

  if (error || !recordId) {
    console.error("createMedicalRecordAndPrescription:", error?.code, error?.message);
    return {
      success: false,
      errorKey: error ? mapDbError(error, { rls: "patientNotFound", duplicate: "recordAlreadyExists" }) : "saveFailed",
    };
  }

  revalidatePath("/[locale]/dashboard/doctor/patients", "page");
  revalidatePath(`/[locale]/dashboard/doctor/patients/${patientId}`, "page");
  revalidatePath("/[locale]/dashboard/patient/medical-notes", "page");
  revalidatePath("/[locale]/dashboard/doctor", "page");

  return { success: true, recordId: recordId as string };
}
