import type { SupabaseClient } from "@supabase/supabase-js";
import { CLINIC_TZ } from "@/lib/doctor/clinic-time";
import { firstParam, normalizeSearch, parsePage } from "@/lib/doctor/search";

export const EARNINGS_PAGE_SIZE = 20;
export const EARNING_FILTERS = ["all", "paid", "unpaid"] as const;
export type EarningFilter = (typeof EARNING_FILTERS)[number];
export interface EarningsQuery { status: EarningFilter; q: string; page: number }
export const DEFAULT_EARNINGS_QUERY: EarningsQuery = { status: "all", q: "", page: 1 };

export interface DoctorEarningRow {
  key: string;
  paymentId: string | null;
  appointmentId: string;
  amount: number;
  status: "paid" | "unpaid" | "refunded";
  paidAt: string | null;
  appointmentTime: string;
  patientName: string;
  patientNameEn: string | null;
  patientPhone: string | null;
}
export interface EarningsSummary { totalPaid: number; unpaid: number; today: number }
export interface EarningsPage { items: DoctorEarningRow[]; total: number; page: number; pageCount: number; query: EarningsQuery; summary: EarningsSummary }

type RawParams = Record<string, string | string[] | undefined>;

export function parseEarningsQuery(sp: RawParams): EarningsQuery {
  const status = firstParam(sp.status);
  return {
    status: (EARNING_FILTERS as readonly string[]).includes(status ?? "") ? (status as EarningFilter) : DEFAULT_EARNINGS_QUERY.status,
    q: normalizeSearch(firstParam(sp.q)),
    page: parsePage(firstParam(sp.page)),
  };
}
export function earningsSearchParams(q: EarningsQuery): URLSearchParams {
  const sp = new URLSearchParams();
  if (q.status !== DEFAULT_EARNINGS_QUERY.status) sp.set("status", q.status);
  if (q.q) sp.set("q", q.q);
  if (q.page > 1) sp.set("page", String(q.page));
  return sp;
}

const COLUMNS = "appointment_id, appointment_time, payment_id, amount, status, paid_at, patient_full_name, patient_full_name_en, patient_phone";

export function mapEarningRow(r: Record<string, unknown>): DoctorEarningRow {
  return {
    key: r.payment_id ? `pay-${r.payment_id}` : `appt-${r.appointment_id}`,
    paymentId: (r.payment_id as string | null) ?? null,
    appointmentId: String(r.appointment_id),
    amount: Number(r.amount ?? 0),
    status: r.status as DoctorEarningRow["status"],
    paidAt: (r.paid_at as string | null) ?? null,
    appointmentTime: String(r.appointment_time),
    patientName: (r.patient_full_name as string | null) ?? "—",
    patientNameEn: (r.patient_full_name_en as string | null) ?? null,
    patientPhone: (r.patient_phone as string | null) ?? null,
  };
}

export async function fetchEarningsSummary(supabase: SupabaseClient, now: Date = new Date()): Promise<EarningsSummary> {
  const { data, error } = await supabase.rpc("get_doctor_earnings_summary", { p_tz: CLINIC_TZ, p_now: now.toISOString() });
  if (error) throw new Error(`earnings summary failed: ${error.code} ${error.message}`);
  const d = (data ?? {}) as Record<string, unknown>;
  return { totalPaid: Number(d.total_paid ?? 0), unpaid: Number(d.unpaid ?? 0), today: Number(d.today ?? 0) };
}

/** one page of earnings rows + the whole-history KPIs, both computed by the database */
export async function fetchEarningsPage(
  supabase: SupabaseClient,
  query: EarningsQuery,
  now: Date = new Date(),
  pageSize: number = EARNINGS_PAGE_SIZE
): Promise<EarningsPage> {
  let page = query.page;
  const run = async (p: number) => {
    let req = supabase.from("doctor_earnings_rows").select(COLUMNS, { count: "exact" });
    if (query.status !== "all") req = req.eq("status", query.status);
    if (query.q) req = req.like("search_text", `%${query.q}%`);
    return req
      .order("appointment_time", { ascending: false })
      .order("appointment_id", { ascending: true })
      .range((p - 1) * pageSize, p * pageSize - 1);
  };

  const [first, summary] = await Promise.all([run(page), fetchEarningsSummary(supabase, now)]);
  let res = first;
  if (res.error) throw new Error(`earnings query failed: ${res.error.code} ${res.error.message}`);
  const total = res.count ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  if (page > pageCount) {
    page = pageCount;
    res = await run(page);
    if (res.error) throw new Error(`earnings query failed: ${res.error.code} ${res.error.message}`);
  }
  return { items: ((res.data ?? []) as Array<Record<string, unknown>>).map(mapEarningRow), total, page, pageCount, query: { ...query, page }, summary };
}
