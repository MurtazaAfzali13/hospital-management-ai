"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const profileSchema = z.object({
  full_name: z.string().trim().min(2, "fullNameRequired"),
  full_name_en: z.string().trim().optional().nullable(),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^[+]?[\d\s-]{8,16}$/.test(val),
      "invalidPhone"
    )
    .optional()
    .nullable(),
  tazkira_number: z.string().trim().optional().nullable(),
  age: z
    .union([z.number().int().min(0, "invalidAge").max(130, "invalidAge"), z.null()])
    .optional(),
  gender: z.enum(["male", "female"]).nullable().optional(),
  address: z.string().trim().optional().nullable(),
});

export interface UpdateProfileState {
  success: boolean;
  errorKey?: string;
  fieldErrors?: Record<string, string>;
}

export async function updatePatientProfile(
  locale: string,
  formData: FormData
): Promise<UpdateProfileState> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, errorKey: "unauthorized" };
  }

  const rawAge = formData.get("age")?.toString().trim() ?? "";
  const parsedAge = rawAge === "" ? null : Number(rawAge);
  const rawGender = formData.get("gender")?.toString().trim() ?? "";

  const payload = {
    full_name: formData.get("full_name")?.toString() ?? "",
    full_name_en: formData.get("full_name_en")?.toString() || null,
    phone: formData.get("phone")?.toString() || null,
    tazkira_number: formData.get("tazkira_number")?.toString() || null,
    age: Number.isNaN(parsedAge) ? -1 : parsedAge,
    gender: rawGender === "" ? null : (rawGender as "male" | "female"),
    address: formData.get("address")?.toString() || null,
  };

  const parsed = profileSchema.safeParse(payload);

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0]?.toString();
      if (field) {
        fieldErrors[field] = issue.message;
      }
    }
    return { success: false, fieldErrors };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.full_name,
      full_name_en: parsed.data.full_name_en || null,
      phone: parsed.data.phone || null,
      tazkira_number: parsed.data.tazkira_number || null,
      age: parsed.data.age ?? null,
      gender: parsed.data.gender ?? null,
      address: parsed.data.address || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) {
    // PostgreSQL Unique Constraint violation (e.g. duplicate tazkira_number)
    if (error.code === "23505") {
      return { success: false, errorKey: "duplicateTazkira" };
    }
    console.error("Profile update error:", error);
    return { success: false, errorKey: "generic" };
  }

  revalidatePath(`/${locale}/dashboard/patient`, "layout");
  revalidatePath(`/${locale}/dashboard/patient/profile`);

  return { success: true };
}