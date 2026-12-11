import "server-only";
import { cache } from "react";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export interface DoctorProfile { role: "doctor"; full_name: string; full_name_en: string | null }
export interface DoctorContext { supabase: SupabaseClient; user: User; profile: DoctorProfile }

export type DoctorAccess =
  | ({ status: "ok" } & DoctorContext)
  | { status: "unauthenticated" }   // no valid session            -> redirect to login
  | { status: "not_doctor" }        // logged in, but not a doctor -> redirect to the patient dashboard
  | { status: "error" };            // transient DB/network error  -> show an error, do NOT redirect

/**
 * Server-side gate for every Doctor page / Server Action.
 *  - getUser() (verified with the Auth server, NOT getSession())
 *  - needs a `doctors` row AND profiles.role === 'doctor'
 *  - doctor_id is ALWAYS ctx.user.id, never client input
 * Inactive doctors (is_active=false) are allowed on purpose: they must still manage existing patients.
 * Memoised per request with React cache() so layout + page + actions share one round-trip.
 */
export const getDoctorAccess = cache(async (): Promise<DoctorAccess> => {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { status: "unauthenticated" };

  const { data, error } = await supabase
    .from("doctors")
    .select("id, profiles!inner(role, full_name, full_name_en)")
    .eq("id", user.id)
    .maybeSingle();
  if (error) return { status: "error" };
  if (!data) return { status: "not_doctor" };

  const raw = (data as { profiles: unknown }).profiles;
  const p = (Array.isArray(raw) ? raw[0] : raw) as { role?: string; full_name?: string; full_name_en?: string | null } | null | undefined;
  if (p?.role !== "doctor") return { status: "not_doctor" };

  return { status: "ok", supabase, user, profile: { role: "doctor", full_name: p.full_name ?? "", full_name_en: p.full_name_en ?? null } };
});

/** Server Actions: returns the context, or null when the caller is not an allowed doctor. */
export async function requireDoctor(): Promise<DoctorContext | null> {
  const access = await getDoctorAccess();
  return access.status === "ok" ? access : null;
}
