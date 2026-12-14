import type { SupabaseClient } from "@supabase/supabase-js";
import { clinicDayBoundsISO } from "@/lib/doctor/clinic-time"
import { firstParam, normalizeSearch, parsePage } from "@/lib/doctor/search";

export const APPOINTMENTS_PAGE_SIZE = 20;
export const DATE_RANGES = ["today", "upcoming", "past", "all"] as const;
export const STATUS_FILTERS = ["all", "pending", "in_progress", "completed", "no_show"] as const;
export type DateRange = (typeof DATE_RANGES)[number];
export type StatusFilter = (typeof STATUS_FILTERS)[number];

export interface AppointmentsQuery { range: DateRange; status: StatusFilter; q: string; page: number }
export const DEFAULT_APPOINTMENTS_QUERY: AppointmentsQuery = { range: "today", status: "all", q: "", page: 1 };

export interface DoctorAppointmentRow {
  id: string;
  patient_id: string;
  appointment_time: string;
  status: "pending" | "in_progress" | "completed" | "cancelled" | "no_show";
  reason: string | null;
  patient: {
    id: string; full_name: string; full_name_en: string | null; phone: string | null;
    age: number | null; gender: string | null; avatar_url: string | null;
  } | null;
  payment: { id: string; amount: number; status: "paid" | "unpaid" | "refunded"; paid_at: string | null } | null;
}
export interface AppointmentsPage { items: DoctorAppointmentRow[]; total: number; page: number; pageCount: number; query: AppointmentsQuery }

type RawParams = Record<string, string | string[] | undefined>;

/** untrusted URL params -> a valid query (unknown values fall back to the defaults) */
export function parseAppointmentsQuery(sp: RawParams): AppointmentsQuery {
  const range = firstParam(sp.range);
  const status = firstParam(sp.status);
  return {
    range: (DATE_RANGES as readonly string[]).includes(range ?? "") ? (range as DateRange) : DEFAULT_APPOINTMENTS_QUERY.range,
    status: (STATUS_FILTERS as readonly string[]).includes(status ?? "") ? (status as StatusFilter) : DEFAULT_APPOINTMENTS_QUERY.status,
    q: normalizeSearch(firstParam(sp.q)),
    page: parsePage(firstParam(sp.page)),
  };
}

/** query -> URL params; defaults are omitted so URLs stay short and "today" is the clean default */
export function appointmentsSearchParams(q: AppointmentsQuery): URLSearchParams {
  const sp = new URLSearchParams();
  if (q.range !== DEFAULT_APPOINTMENTS_QUERY.range) sp.set("range", q.range);
  if (q.status !== DEFAULT_APPOINTMENTS_QUERY.status) sp.set("status", q.status);
  if (q.q) sp.set("q", q.q);
  if (q.page > 1) sp.set("page", String(q.page));
  return sp;
}

const COLUMNS =
  "id, patient_id, appointment_time, status, reason, patient_full_name, patient_full_name_en, patient_phone, patient_age, patient_gender, patient_avatar_url, payment_id, payment_amount, payment_status, payment_paid_at";

export function mapAppointmentListRow(r: Record<string, unknown>): DoctorAppointmentRow {
  const hasPatient = r.patient_full_name !== null && r.patient_full_name !== undefined;
  return {
    id: String(r.id),
    patient_id: String(r.patient_id),
    appointment_time: String(r.appointment_time),
    status: r.status as DoctorAppointmentRow["status"],
    reason: (r.reason as string | null) ?? null,
    patient: hasPatient
      ? {
          id: String(r.patient_id),
          full_name: String(r.patient_full_name),
          full_name_en: (r.patient_full_name_en as string | null) ?? null,
          phone: (r.patient_phone as string | null) ?? null,
          age: r.patient_age === null || r.patient_age === undefined ? null : Number(r.patient_age),
          gender: (r.patient_gender as string | null) ?? null,
          avatar_url: (r.patient_avatar_url as string | null) ?? null,
        }
      : null,
    payment: r.payment_id
      ? {
          id: String(r.payment_id),
          amount: Number(r.payment_amount ?? 0),
          status: r.payment_status as "paid" | "unpaid" | "refunded",
          paid_at: (r.payment_paid_at as string | null) ?? null,
        }
      : null,
  };
}

/** one page of the doctor's appointments: clinic-day filtering, status, search, ordering and counting happen in the database */
export async function fetchAppointmentsPage(
  supabase: SupabaseClient,
  query: AppointmentsQuery,
  now: Date = new Date(),
  pageSize: number = APPOINTMENTS_PAGE_SIZE
): Promise<AppointmentsPage> {
  const { start, end } = clinicDayBoundsISO(now);
  // today / upcoming read forwards in time; past / all read newest-first so page 1 is the most relevant one
  const ascending = query.range === "today" || query.range === "upcoming";
  let page = query.page;

  const run = async (p: number) => {
    let req = supabase.from("doctor_appointment_list").select(COLUMNS, { count: "exact" });
    if (query.range === "today") req = req.gte("appointment_time", start).lte("appointment_time", end);
    else if (query.range === "upcoming") req = req.gt("appointment_time", end);
    else if (query.range === "past") req = req.lt("appointment_time", start);
    if (query.status !== "all") req = req.eq("status", query.status);
    if (query.q) req = req.like("search_text", `%${query.q}%`);
    return req
      .order("appointment_time", { ascending })
      .order("id", { ascending: true })
      .range((p - 1) * pageSize, p * pageSize - 1);
  };

  let res = await run(page);
  if (res.error) throw new Error(`appointments query failed: ${res.error.code} ${res.error.message}`);
  const total = res.count ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  if (page > pageCount) {
    page = pageCount;
    res = await run(page);
    if (res.error) throw new Error(`appointments query failed: ${res.error.code} ${res.error.message}`);
  }
  return {
    items: ((res.data ?? []) as Array<Record<string, unknown>>).map(mapAppointmentListRow),
    total, page, pageCount, query: { ...query, page },
  };
}
