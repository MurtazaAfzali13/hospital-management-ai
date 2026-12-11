"use server";

import { revalidatePath } from "next/cache";
import { requireDoctor } from "@/lib/auth/require-doctor"
import { mapDbError, type ActionErrorKey } from "@/lib/doctor/db-errors";
import { doctorSettingsSchema, fieldErrorsFrom } from "@/lib/doctor/validation"

export interface UpdateDoctorSettingsState {
  success: boolean;
  errorKey?: ActionErrorKey;
  fieldErrors?: Record<string, string>;
}

/** field -> i18n key (independent of the installed zod version / default messages) */
const FIELD_KEYS: Record<string, string> = {
  consultation_fee: "invalidFee",
  specialty: "specialtyRequired",
  specialty_en: "invalidInput",
  bio: "invalidInput",
  bio_en: "invalidInput",
  is_active: "invalidInput",
};

export async function updateDoctorSettings(input: {
  consultation_fee: number | string;
  specialty: string;
  specialty_en?: string | null;
  bio?: string | null;
  bio_en?: string | null;
  is_active: boolean;
}): Promise<UpdateDoctorSettingsState> {
  const ctx = await requireDoctor();
  if (!ctx) return { success: false, errorKey: "unauthorized" };
  const { supabase, user } = ctx;

  const parsed = doctorSettingsSchema.safeParse(input);
  if (!parsed.success) return { success: false, fieldErrors: fieldErrorsFrom(parsed.error, FIELD_KEYS) };

  const { data, error } = await supabase
    .from("doctors")
    .update({
      consultation_fee: parsed.data.consultation_fee,
      specialty: parsed.data.specialty,
      specialty_en: parsed.data.specialty_en || null,
      bio: parsed.data.bio || null,
      bio_en: parsed.data.bio_en || null,
      is_active: parsed.data.is_active,
    })
    .eq("id", user.id)               // always the session user, never client input
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("updateDoctorSettings:", error.code, error.message);
    return { success: false, errorKey: mapDbError(error) };
  }
  if (!data) return { success: false, errorKey: "saveFailed" };   // 0 rows updated

  revalidatePath("/[locale]/dashboard/doctor", "layout");
  revalidatePath("/[locale]/dashboard/doctor/settings", "page");
  revalidatePath("/[locale]/doctors", "page");
  return { success: true };
}
