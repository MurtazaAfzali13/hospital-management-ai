import { z } from "zod";

/** NOTE: lives outside the "use server" files on purpose — those may only export async functions. */
export const MAX_PAYMENT_AMOUNT = 10_000_000; // app limit; the DB hard limit is 100,000,000
export const MAX_CONSULTATION_FEE = 10_000_000;
export const MAX_MEDICATIONS = 30;            // DB hard limit is 50

export const uuidSchema = z.string().uuid();

export const doctorStatusSchema = z.enum(["in_progress", "completed", "no_show"]);
export type DoctorAllowedStatus = z.infer<typeof doctorStatusSchema>;

/** states from which a doctor may move an appointment to each target (mirrors guard_appointment_write) */
export const ALLOWED_FROM: Record<DoctorAllowedStatus, readonly string[]> = {
  in_progress: ["pending"],
  completed: ["pending", "in_progress"],
  no_show: ["pending", "in_progress"],
};

export const statusInputSchema = z.object({ appointmentId: uuidSchema, nextStatus: doctorStatusSchema });

export const paymentInputSchema = z.object({
  appointmentId: uuidSchema,
  customAmount: z.number().finite().nonnegative().max(MAX_PAYMENT_AMOUNT).optional(),
});

export const round2 = (n: number) => Math.round(n * 100) / 100;

export const medicationSchema = z.object({
  name: z.string().trim().min(1, "medicationNameRequired").max(200, "medicationTooLong"),
  dosage: z.string().trim().min(1, "dosageRequired").max(100, "medicationTooLong"),
  frequency: z.string().trim().min(1, "frequencyRequired").max(100, "medicationTooLong"),
  duration: z.string().trim().min(1, "durationRequired").max(100, "medicationTooLong"),
  instructions: z.string().trim().max(500, "medicationTooLong").optional(),
});
export type MedicationInput = z.infer<typeof medicationSchema>;

export const createRecordSchema = z.object({
  patientId: z.string().uuid("invalidPatient"),
  appointmentId: z.string().uuid("invalidAppointment").optional().nullable(),
  symptoms: z.string().trim().max(10_000, "textTooLong").optional().nullable(),
  diagnosis: z.string().trim().min(2, "diagnosisRequired").max(5_000, "textTooLong"),
  notes: z.string().trim().max(20_000, "textTooLong").optional().nullable(),
  medications: z.array(medicationSchema).max(MAX_MEDICATIONS, "tooManyMedications").default([]),
});

/** "" / null / undefined -> NaN (rejected) instead of z.coerce silently turning them into 0 */
const strictNumber = (max: number) =>
  z.preprocess(
    (v) => (typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN),
    z.number().finite().min(0).max(max)
  );

export const doctorSettingsSchema = z.object({
  consultation_fee: strictNumber(MAX_CONSULTATION_FEE),
  specialty: z.string().trim().min(2).max(100),
  specialty_en: z.string().trim().max(100).optional().nullable(),
  bio: z.string().trim().max(2000).optional().nullable(),
  bio_en: z.string().trim().max(2000).optional().nullable(),
  is_active: z.boolean(),
});

/** first error per field. `keys` maps a field to the i18n key; otherwise the issue message is used. */
export function fieldErrorsFrom(error: z.ZodError, keys: Record<string, string> = {}): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = issue.path.join(".") || "form";
    if (!out[field]) out[field] = keys[String(issue.path[0] ?? "")] ?? issue.message;
  }
  return out;
}
