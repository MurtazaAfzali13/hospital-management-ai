import "server-only";
import { cache } from "react";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export interface DoctorProfile { role: "doctor"; full_name: string; full_name_en: string | null; avatar_url: string | null }
export interface DoctorRecord {
  specialty: string; specialty_en: string | null; consultation_fee: number; is_active: boolean;
  bio: string | null; bio_en: string | null;
}
export interface DoctorContext { supabase: SupabaseClient; user: User; profile: DoctorProfile; doctor: DoctorRecord }

export type DoctorAccess =
  | ({ status: "ok" } & DoctorContext)
  | { status: "unauthenticated" }   // no valid session            -> redirect to login
  | { status: "not_doctor" }        // logged in, but not a doctor -> redirect to the patient dashboard
  | { status: "error" };            // transient DB/network error  -> show an error, do NOT redirect

/**
 * Server-side gate for every Doctor page / layout / Server Action — ONE query that also carries the data the
 * layout (sidebar), overview (name) and settings pages need, so they no longer repeat it.
 *  - getUser() (verified with the Auth server, NOT getSession())
 *  - needs a `doctors` row AND profiles.role === 'doctor'
 *  - doctor_id is ALWAYS ctx.user.id, never client input
 * Inactive doctors (is_active=false) are allowed on purpose: they must still manage existing patients.
 * Memoised per request with React cache(): layout + page + actions share ONE round-trip.
 */

/**
 * Only a REAL "you are not logged in" answer may send the user to the login page.
 * A network hiccup / timeout / 5xx while asking the Auth server must NOT look like "logged out" (that used to
 * bounce valid sessions to /login) -> it becomes status "error" (error.tsx with a retry button).
 */
export function classifyAuthError(error: { name?: string; status?: number; message?: string } | null | undefined): "unauthenticated" | "error" {
  if (!error) return "unauthenticated";
  if (error.name === "AuthSessionMissingError") return "unauthenticated";
  if (error.name === "AuthRetryableFetchError" || error.name === "AuthUnknownError") return "error";
  const status = typeof error.status === "number" ? error.status : undefined;
  if (status === 0 || (status !== undefined && status >= 500)) return "error";
  if (/fetch failed|network|timeout|timed out|ECONN|ENOTFOUND/i.test(error.message ?? "")) return "error";
  return "unauthenticated";                      // 400/401/403: invalid / expired / revoked session
}

export const getDoctorAccess = cache(async (): Promise<DoctorAccess> => {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    const status = classifyAuthError(authError);
    // visible in the terminal: tells you WHY a page sent you to /login
    console.warn(`[doctor-access] ${status}:`, authError ? `${authError.name} status=${(authError as { status?: number }).status} ${authError.message}` : "no user / no session cookie");
    return { status };
  }

  const { data, error } = await supabase
    .from("doctors")
    .select("id, specialty, specialty_en, consultation_fee, is_active, bio, bio_en, profiles!inner(role, full_name, full_name_en, avatar_url)")
    .eq("id", user.id)
    .maybeSingle();
  if (error) { console.warn("[doctor-access] doctors query failed:", error.code, error.message); return { status: "error" }; }
  if (!data) { console.warn("[doctor-access] not_doctor: no doctors row visible for user", user.id); return { status: "not_doctor" }; }

  const row = data as unknown as Record<string, unknown> & { profiles: unknown };
  const raw = row.profiles;
  const p = (Array.isArray(raw) ? raw[0] : raw) as { role?: string; full_name?: string; full_name_en?: string | null; avatar_url?: string | null } | null | undefined;
  if (p?.role !== "doctor") return { status: "not_doctor" };

  return {
    status: "ok", supabase, user,
    profile: { role: "doctor", full_name: p.full_name ?? "", full_name_en: p.full_name_en ?? null, avatar_url: p.avatar_url ?? null },
    doctor: {
      specialty: (row.specialty as string) ?? "",
      specialty_en: (row.specialty_en as string | null) ?? null,
      consultation_fee: Number(row.consultation_fee ?? 0),
      is_active: row.is_active !== false,
      bio: (row.bio as string | null) ?? null,
      bio_en: (row.bio_en as string | null) ?? null,
    },
  };
});

/** Server Actions: returns the context, or null when the caller is not an allowed doctor. */
export async function requireDoctor(): Promise<DoctorContext | null> {
  const access = await getDoctorAccess();
  return access.status === "ok" ? access : null;
}
