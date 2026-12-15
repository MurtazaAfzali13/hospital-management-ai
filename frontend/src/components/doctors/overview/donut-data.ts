import type { DoctorAnalyticsData } from "./types";
import { CHART_COLORS } from "./chart-theme";

export interface DonutSlice { key: "completed" | "in_progress" | "pending" | "no_show" | "cancelled"; value: number; color: string }

/**
 * Slices of the status donut. M5: the KPI card says "total N" but the donut only knew 4 statuses, so the two numbers
 * disagreed whenever something was cancelled. The remainder (total - the 4 known statuses) is exactly the cancelled
 * appointments, so it becomes a 5th slice and the donut always adds up to the KPI total.
 */
export function buildDonutSlices(kpis: DoctorAnalyticsData["kpis"]): { slices: DonutSlice[]; total: number } {
  const n = (v: unknown) => Math.max(0, Number(v) || 0);
  const known: DonutSlice[] = [
    { key: "completed", value: n(kpis.completed_appointments), color: CHART_COLORS.completed },
    { key: "in_progress", value: n(kpis.in_progress_appointments), color: CHART_COLORS.in_progress },
    { key: "pending", value: n(kpis.pending_appointments), color: CHART_COLORS.pending },
    { key: "no_show", value: n(kpis.no_show_appointments), color: CHART_COLORS.no_show },
  ];
  const knownSum = known.reduce((s, x) => s + x.value, 0);
  const total = Math.max(n(kpis.total_appointments), knownSum);
  const slices = [...known, { key: "cancelled" as const, value: total - knownSum, color: CHART_COLORS.cancelled }];
  return { slices, total };
}
