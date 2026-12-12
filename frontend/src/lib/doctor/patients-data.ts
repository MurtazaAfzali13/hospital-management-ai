import type { SupabaseClient } from "@supabase/supabase-js";

export const PATIENTS_PAGE_SIZE = 12;
export const MAX_SEARCH_LENGTH = 64;
const MAX_PAGE = 10_000;

export interface DoctorPatientListItem {
  id: string;
  full_name: string;
  full_name_en: string | null;
  phone: string | null;
  age: number | null;
  gender: string | null;
  avatar_url: string | null;
  totalVisits: number;
  lastVisit: string | null;          // newest COMPLETED visit (null = none yet)
}
export interface PatientsPage { items: DoctorPatientListItem[]; total: number; page: number; pageCount: number; query: string }

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/**
 * Same normalisation the database view applies to `search_text` (Persian/Arabic digits -> 0-9, Arabic ي/ك -> ی/ک, lower-case),
 * plus: whitespace collapsed, LIKE wildcards removed, length capped. Used for the query AND for the input box.
 */
export function normalizeSearch(raw: unknown): string {
  if (typeof raw !== "string") return "";
  let s = raw.normalize("NFKC").toLowerCase();
  s = s.replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
       .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
       .replace(/ي/g, "ی").replace(/ك/g, "ک");
  s = s.replace(/[%_\\*,()"']/g, " ").replace(/\s+/g, " ").trim();
  return s.slice(0, MAX_SEARCH_LENGTH);
}

export function parsePage(raw: unknown): number {
  const n = typeof raw === "string" && /^\d{1,5}$/.test(raw) ? Number(raw) : 1;
  return Math.min(Math.max(n, 1), MAX_PAGE);
}

const COLUMNS = "id, full_name, full_name_en, phone, age, gender, avatar_url, total_visits, last_visit";

function mapRow(r: Record<string, unknown>): DoctorPatientListItem {
  return {
    id: String(r.id),
    full_name: String(r.full_name ?? ""),
    full_name_en: (r.full_name_en as string | null) ?? null,
    phone: (r.phone as string | null) ?? null,
    age: r.age === null || r.age === undefined ? null : Number(r.age),
    gender: (r.gender as string | null) ?? null,
    avatar_url: (r.avatar_url as string | null) ?? null,
    totalVisits: Number(r.total_visits ?? 0),
    lastVisit: (r.last_visit as string | null) ?? null,
  };
}

/** one page of the doctor's patients, searched + ordered + counted by the database (see 06_doctor_patient_summary.sql) */
export async function fetchPatientsPage(
  supabase: SupabaseClient,
  opts: { q?: unknown; page?: unknown; pageSize?: number } = {}
): Promise<PatientsPage> {
  const pageSize = opts.pageSize ?? PATIENTS_PAGE_SIZE;
  const query = normalizeSearch(opts.q);
  let page = parsePage(opts.page);

  const run = async (p: number) => {
    let req = supabase.from("doctor_patient_summary").select(COLUMNS, { count: "exact" });
    if (query) req = req.like("search_text", `%${query}%`);
    return req
      .order("last_activity", { ascending: false })
      .order("id", { ascending: true })                       // stable order for paging
      .range((p - 1) * pageSize, p * pageSize - 1);
  };

  let res = await run(page);
  if (res.error) throw new Error(`patients query failed: ${res.error.code} ${res.error.message}`);

  const total = res.count ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  if (page > pageCount) {                                      // e.g. a stale ?page=9 after the list shrank
    page = pageCount;
    res = await run(page);
    if (res.error) throw new Error(`patients query failed: ${res.error.code} ${res.error.message}`);
  }
  return { items: ((res.data ?? []) as Array<Record<string, unknown>>).map(mapRow), total, page, pageCount, query };
}
