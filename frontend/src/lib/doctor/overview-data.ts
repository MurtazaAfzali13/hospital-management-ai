import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { ANALYTICS_RPC_ACCEPTS_TZ, CLINIC_TZ, clinicDayBoundsISO } from "@/lib/doctor/clinic-time"
import type { AnalyticsRange, DashboardAppointmentItem, DoctorAnalyticsData } from "@/components/doctors/overview/types";

/**
 * The overview page's three queries, written ONCE and used by BOTH the server page (first paint)
 * and the client (refresh / range switch / realtime). Same function => same day boundaries (CLINIC_TZ),
 * same normalisation, same validation. (Before: two diverging copies, one in UTC and one in browser time.)
 */
export type OverviewPart = "analytics" | "today" | "recent";
export interface OverviewData {
  analytics: DoctorAnalyticsData | null;               // null = this part FAILED (caller keeps previous data)
  today: DashboardAppointmentItem[] | null;
  recent: DashboardAppointmentItem[] | null;
  failed: OverviewPart[];
}

export const RECENT_LIMIT = 5;
const RECENT_FETCH = 25;   // fetch more, then collapse to one row per patient

const APPT_SELECT = `
  id, patient_id, appointment_time, status, reason,
  patient:profiles!appointments_patient_id_fkey(full_name, full_name_en, phone, avatar_url)
`;

const num = z.preprocess((v) => (v === null || v === undefined || v === "" ? 0 : Number(v)), z.number().finite());
const analyticsSchema = z.object({
  kpis: z.object({
    total_appointments: num, completed_appointments: num, pending_appointments: num,
    in_progress_appointments: num, no_show_appointments: num, total_revenue: num, unpaid_amount: num,
  }),
  series: z.array(z.object({
    label: z.preprocess((v) => (v === null || v === undefined ? "" : String(v)), z.string()),
    appointments: num, completed: num, revenue: num,
  })).default([]),
});

/** runtime-validates the RPC result instead of a blind `as DoctorAnalyticsData` */
export function parseAnalytics(raw: unknown, range: AnalyticsRange): DoctorAnalyticsData | null {
  const parsed = analyticsSchema.safeParse(raw);
  if (!parsed.success) { console.warn("get_doctor_analytics: unexpected shape", parsed.error.issues[0]); return null; }
  return { range, kpis: parsed.data.kpis, series: parsed.data.series };
}

export function normalizeAppointments(rows: unknown): DashboardAppointmentItem[] {
  if (!Array.isArray(rows)) return [];
  const out: DashboardAppointmentItem[] = [];
  for (const r of rows as Array<Record<string, unknown>>) {
    if (!r || typeof r.id !== "string") continue;
    const p = Array.isArray(r.patient) ? r.patient[0] : r.patient;
    out.push({
      id: r.id,
      patient_id: String(r.patient_id),
      appointment_time: String(r.appointment_time),
      status: r.status as DashboardAppointmentItem["status"],
      reason: (r.reason as string | null) ?? null,
      patient: (p as DashboardAppointmentItem["patient"]) ?? null,
    });
  }
  return out;
}

/** one row per patient (the newest), preserving order */
export function dedupeByPatient(items: DashboardAppointmentItem[], limit = RECENT_LIMIT): DashboardAppointmentItem[] {
  const seen = new Set<string>();
  const out: DashboardAppointmentItem[] = [];
  for (const it of items) {
    if (seen.has(it.patient_id)) continue;
    seen.add(it.patient_id);
    out.push(it);
    if (out.length >= limit) break;
  }
  return out;
}

export const analyticsArgs = (range: AnalyticsRange) =>
  ANALYTICS_RPC_ACCEPTS_TZ ? { p_range: range, p_tz: CLINIC_TZ } : { p_range: range };

export async function fetchOverviewData(
  supabase: SupabaseClient,
  doctorId: string,
  range: AnalyticsRange,
  now: Date = new Date()
): Promise<OverviewData> {
  const { start, end } = clinicDayBoundsISO(now);

  const [analyticsRes, todayRes, recentRes] = await Promise.all([
    supabase.rpc("get_doctor_analytics", analyticsArgs(range)),
    supabase.from("appointments").select(APPT_SELECT)
      .eq("doctor_id", doctorId)
      .gte("appointment_time", start).lte("appointment_time", end)
      .in("status", ["pending", "in_progress"])
      .order("appointment_time", { ascending: true })
      .limit(6),
    supabase.from("appointments").select(APPT_SELECT)
      .eq("doctor_id", doctorId)
      .lte("appointment_time", now.toISOString())          // "recent" = already happened, never future bookings
      .order("appointment_time", { ascending: false })
      .limit(RECENT_FETCH),
  ]);

  const failed: OverviewPart[] = [];
  // handled failures (the UI shows a retry banner) -> warn, so the Next.js dev error overlay stays quiet
  const log = (part: string, e: { code?: string; message?: string }) => console.warn(`overview/${part}:`, e.code, e.message);

  let analytics: DoctorAnalyticsData | null = null;
  if (analyticsRes.error) { log("analytics", analyticsRes.error); failed.push("analytics"); }
  else { analytics = parseAnalytics(analyticsRes.data, range); if (!analytics) failed.push("analytics"); }

  let today: DashboardAppointmentItem[] | null = null;
  if (todayRes.error) { log("today", todayRes.error); failed.push("today"); }
  else today = normalizeAppointments(todayRes.data);

  let recent: DashboardAppointmentItem[] | null = null;
  if (recentRes.error) { log("recent", recentRes.error); failed.push("recent"); }
  else recent = dedupeByPatient(normalizeAppointments(recentRes.data));

  return { analytics, today, recent, failed };
}
