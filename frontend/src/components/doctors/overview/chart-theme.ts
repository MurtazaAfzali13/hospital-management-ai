import { intlLocale } from "@/lib/doctor/clinic-time";

/**
 * One place for the look of every Recharts chart, so light AND dark mode stay readable.
 * Recharts' defaults (#666 ticks, white tooltip) are invisible/ugly on the dark card — everything here uses the
 * app's CSS variables, so it follows next-themes automatically.
 */
export const AXIS_TICK = { fontSize: 11, fill: "var(--muted-foreground)" } as const;
export const GRID_STROKE = "var(--border)";
export const CHART_COLORS = {
  total: "#0d9488",       // teal-600
  completed: "#34d399",   // emerald-400
  revenue: "#10b981",     // emerald-500
  in_progress: "#0ea5e9",
  pending: "#f59e0b",
  no_show: "#f43f5e",
  cancelled: "#94a3b8",   // slate-400
  empty: "#cbd5e1",
} as const;

export const tooltipProps = (locale: string) => ({
  contentStyle: {
    borderRadius: "12px",
    border: "1px solid var(--border)",
    backgroundColor: "var(--card)",
    color: "var(--foreground)",
    fontSize: "12px",
    direction: (locale === "fa" ? "rtl" : "ltr") as "rtl" | "ltr",
  },
  labelStyle: { color: "var(--foreground)", fontWeight: 600 },
  itemStyle: { color: "var(--foreground)" },
  cursor: { fill: "var(--muted)", opacity: 0.35 },
});

const PERSIAN = "۰۱۲۳۴۵۶۷۸۹";
/** 0-9 -> ۰-۹ in Persian; unchanged otherwise (axis labels such as "12-11" or "09:00" come from the database in Latin digits) */
export function localizeDigits(value: string | number, locale: string): string {
  const s = String(value);
  return locale === "fa" ? s.replace(/[0-9]/g, (d) => PERSIAN[Number(d)]) : s;
}

export const compactNumber = (locale: string) => {
  const f = new Intl.NumberFormat(intlLocale(locale), { notation: "compact", maximumFractionDigits: 1 });
  return (v: number) => f.format(v);
};
export const plainNumber = (locale: string) => {
  const f = new Intl.NumberFormat(intlLocale(locale));
  return (v: number) => f.format(v);
};
