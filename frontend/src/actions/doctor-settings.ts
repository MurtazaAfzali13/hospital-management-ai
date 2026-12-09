"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const doctorSettingsSchema = z.object({
  consultation_fee: z.coerce.number().min(0, "invalidFee"),
  specialty: z.string().trim().min(2, "specialtyRequired"),
  specialty_en: z.string().trim().optional().nullable(),
  bio: z.string().trim().optional().nullable(),
  bio_en: z.string().trim().optional().nullable(),
  is_active: z.boolean(),
});

export interface UpdateDoctorSettingsState {
  success: boolean;
  errorKey?: string;
  fieldErrors?: Record<string, string>;
}

export async function updateDoctorSettings(input: {
  consultation_fee: number | string;
  specialty: string;
  specialty_en?: string | null;
  bio?: string | null;
  bio_en?: string | null;
  is_active: boolean;
}): Promise<UpdateDoctorSettingsState> {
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

  const parsed = doctorSettingsSchema.safeParse(input);

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0]?.toString();
      if (field && !fieldErrors[field]) {
        fieldErrors[field] = issue.message;
      }
    }
    return { success: false, fieldErrors };
  }

  const { error } = await supabase
    .from("doctors")
    .update({
      consultation_fee: parsed.data.consultation_fee,
      specialty: parsed.data.specialty,
      specialty_en: parsed.data.specialty_en || null,
      bio: parsed.data.bio || null,
      bio_en: parsed.data.bio_en || null,
      is_active: parsed.data.is_active,
    })
    .eq("id", user.id);

  if (error) {
    console.error("updateDoctorSettings error:", error.message);
    return { success: false, errorKey: "saveFailed" };
  }

  revalidatePath("/[locale]/dashboard/doctor", "layout");
  revalidatePath("/[locale]/dashboard/doctor/settings", "page");
  revalidatePath("/[locale]/doctors", "page");

  return { success: true };
}
