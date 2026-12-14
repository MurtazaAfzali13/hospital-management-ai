/** Shared by every doctor list (patients, appointments, earnings). Client-safe (no server imports). */
export const MAX_SEARCH_LENGTH = 64;
const MAX_PAGE = 10_000;
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/**
 * Same normalisation the database views apply to `search_text` (Persian/Arabic digits -> 0-9, Arabic ي/ك -> ی/ک, lower-case),
 * plus: whitespace collapsed, LIKE / PostgREST metacharacters removed, length capped.
 */
/** Persian (۰-۹) and Arabic-Indic (٠-٩) digits -> 0-9 */
export function normalizeDigits(s: string): string {
  return s.replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d))).replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)));
}

export function normalizeSearch(raw: unknown): string {
  if (typeof raw !== "string") return "";
  let s = normalizeDigits(raw.normalize("NFKC").toLowerCase());
  s = s.replace(/ي/g, "ی").replace(/ك/g, "ک");
  s = s.replace(/[%_\\*,()"']/g, " ").replace(/\s+/g, " ").trim();
  return s.slice(0, MAX_SEARCH_LENGTH);
}

export function parsePage(raw: unknown): number {
  const n = typeof raw === "string" && /^\d{1,5}$/.test(raw) ? Number(raw) : 1;
  return Math.min(Math.max(n, 1), MAX_PAGE);
}

export const firstParam = (v: string | string[] | undefined): string | undefined => (Array.isArray(v) ? v[0] : v);

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: unknown): v is string => typeof v === "string" && UUID_RE.test(v);
