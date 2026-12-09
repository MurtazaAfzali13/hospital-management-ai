"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const medicationSchema = z.object({
  name: z.string().trim().min(1, "medicationNameRequired"),
  dosage: z.string().trim().min(1, "dosageRequired"),
  frequency: z.string().trim().min(1, "frequencyRequired"),
  duration: z.string().trim().min(1, "durationRequired"),
  instructions: z.string().trim().optional(),
});

const createRecordSchema = z.object({
  patientId: z.string().uuid("invalidPatient"),
  appointmentId: z.string().uuid("invalidAppointment").optional().nullable(),
  symptoms: z.string().trim().optional().nullable(),
  diagnosis: z.string().trim().min(2, "diagnosisRequired"),
  notes: z.string().trim().optional().nullable(),
  medications: z.array(medicationSchema).default([]),
});

export type MedicationInput = z.infer<typeof medicationSchema>;

export interface CreateMedicalRecordState {
  success: boolean;
  errorKey?: string;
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
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, errorKey: "unauthorized" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "doctor") {
    return { success: false, errorKey: "unauthorized" };
  }

  const parsed = createRecordSchema.safeParse({
    patientId: input.patientId,
    appointmentId: input.appointmentId || null,
    symptoms: input.symptoms || null,
    diagnosis: input.diagnosis,
    notes: input.notes || null,
    medications: input.medications ?? [],
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path.join(".") || "form";
      if (!fieldErrors[field]) {
        fieldErrors[field] = issue.message;
      }
    }
    return { success: false, fieldErrors };
  }

  const { patientId, appointmentId, symptoms, diagnosis, notes, medications } =
    parsed.data;

  // اطمینان از اینکه این مریض حداقل یک نوبت با همین داکتر داشته باشد
  const { data: linkedAppointment, error: linkError } = await supabase
    .from("appointments")
    .select("id")
    .eq("doctor_id", user.id)
    .eq("patient_id", patientId)
    .limit(1)
    .maybeSingle();

  if (linkError || !linkedAppointment) {
    return { success: false, errorKey: "patientNotFound" };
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

    if (!ownedAppt) {
      return { success: false, errorKey: "invalidAppointment" };
    }
    verifiedAppointmentId = ownedAppt.id;
  }

  const { data: record, error: recordError } = await supabase
    .from("medical_records")
    .insert({
      appointment_id: verifiedAppointmentId,
      patient_id: patientId,
      doctor_id: user.id,
      symptoms: symptoms || null,
      diagnosis,
      notes: notes || null,
    })
    .select("id")
    .single();

  if (recordError || !record) {
    console.error("createMedicalRecord error:", recordError?.message);
    return { success: false, errorKey: "saveFailed" };
  }

  if (medications.length > 0) {
    const cleanedMeds = medications.map((med) => ({
      name: med.name,
      dosage: med.dosage,
      frequency: med.frequency,
      duration: med.duration,
      ...(med.instructions ? { instructions: med.instructions } : {}),
    }));

    const { error: rxError } = await supabase.from("prescriptions").insert({
      medical_record_id: record.id,
      patient_id: patientId,
      doctor_id: user.id,
      medications: cleanedMeds,
    });

    if (rxError) {
      console.error("createPrescription error:", rxError.message);
      return { success: false, errorKey: "prescriptionFailed" };
    }
  }

  revalidatePath("/[locale]/dashboard/doctor/patients", "page");
  revalidatePath(`/[locale]/dashboard/doctor/patients/${patientId}`, "page");
  revalidatePath("/[locale]/dashboard/patient/medical-notes", "page");
  revalidatePath("/[locale]/dashboard/doctor", "page");

  return { success: true, recordId: record.id };
}
