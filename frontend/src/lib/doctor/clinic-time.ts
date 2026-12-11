/**
 * Single source of truth for "what day / what time is it AT THE CLINIC".
 * Not server-only: used by server pages AND client components, so both sides always agree
 * regardless of the server's timezone (UTC on Vercel/Supabase) or the browser's timezone.
 * Every Intl call below passes an explicit `timeZone`, which is what makes SSR output identical
 * to the first client render (no hydration mismatch).
 */
export const CLINIC_TZ = "Asia/Kabul";

/**
 * Flip to true ONLY after the analytics RPC has been migrated to accept `p_tz`
 * (see the Phase 3 note about get_doctor_analytics). While false the app calls the RPC exactly as before.
 */
export const ANALYTICS_RPC_ACCEPTS_TZ = false;

export const intlLocale = (locale: string) => (locale === "fa" ? "fa-AF" : "en-US");

const partsFormatters = new Map<string, Intl.DateTimeFormat>();
function partsOf(date: Date, tz: string) {
  let f = partsFormatters.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone: tz, hourCycle: "h23",
      year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
    });
    partsFormatters.set(tz, f);
  }
  const get = (type: Intl.DateTimeFormatPartTypes) => Number(f!.formatToParts(date).find((p) => p.type === type)!.value);
  return { year: get("year"), month: get("month"), day: get("day"), hour: get("hour"), minute: get("minute"), second: get("second") };
}

/** offset (ms) of `tz` from UTC at the instant `date`  (+4:30 for Kabul => 16_200_000) */
export function tzOffsetMs(date: Date, tz: string = CLINIC_TZ): number {
  const p = partsOf(date, tz);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

/** the UTC instant of 00:00:00 on calendar day y-m-d in `tz` (DST-safe via a second pass) */
export function zonedMidnightToUtc(y: number, m: number, d: number, tz: string = CLINIC_TZ): Date {
  const guess = Date.UTC(y, m - 1, d, 0, 0, 0);
  let utc = guess - tzOffsetMs(new Date(guess), tz);
  utc = guess - tzOffsetMs(new Date(utc), tz);
  return new Date(utc);
}

/** calendar day (in the clinic tz) that contains `now` */
export function clinicYmd(now: Date = new Date(), tz: string = CLINIC_TZ) {
  const p = partsOf(now, tz);
  return { y: p.year, m: p.month, d: p.day };
}

/** [start, end] of the clinic's current day; end = last millisecond of the day */
export function clinicDayBounds(now: Date = new Date(), tz: string = CLINIC_TZ): { start: Date; end: Date } {
  const { y, m, d } = clinicYmd(now, tz);
  const start = zonedMidnightToUtc(y, m, d, tz);
  const next = new Date(Date.UTC(y, m - 1, d + 1));
  const nextStart = zonedMidnightToUtc(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate(), tz);
  return { start, end: new Date(nextStart.getTime() - 1) };
}

export function clinicDayBoundsISO(now: Date = new Date(), tz: string = CLINIC_TZ) {
  const { start, end } = clinicDayBounds(now, tz);
  return { start: start.toISOString(), end: end.toISOString() };
}

/** "2026-12-10" — handy for comparing "is this timestamp today at the clinic?" */
export function clinicDayKey(date: Date | string, tz: string = CLINIC_TZ): string {
  const p = partsOf(typeof date === "string" ? new Date(date) : date, tz);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

export function clinicHour(date: Date, tz: string = CLINIC_TZ): number {
  return partsOf(date, tz).hour;
}

export type GreetingKey = "goodMorning" | "goodAfternoon" | "goodEvening";
export function greetingKeyFor(date: Date, tz: string = CLINIC_TZ): GreetingKey {
  const h = clinicHour(date, tz);
  return h < 12 ? "goodMorning" : h < 17 ? "goodAfternoon" : "goodEvening";
}

const fmtCache = new Map<string, Intl.DateTimeFormat>();
export function formatClinicDate(
  date: Date | string,
  locale: string,
  options: Intl.DateTimeFormatOptions,
  tz: string = CLINIC_TZ
): string {
  const key = `${locale}|${tz}|${JSON.stringify(options)}`;
  let f = fmtCache.get(key);
  if (!f) { f = new Intl.DateTimeFormat(intlLocale(locale), { ...options, timeZone: tz }); fmtCache.set(key, f); }
  return f.format(typeof date === "string" ? new Date(date) : date);
}

export const formatClinicTime = (date: Date | string, locale: string, tz: string = CLINIC_TZ) =>
  formatClinicDate(date, locale, { hour: "2-digit", minute: "2-digit" }, tz);
