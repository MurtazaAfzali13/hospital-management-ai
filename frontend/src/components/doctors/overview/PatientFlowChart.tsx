"use client";

import React, { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { BarChart3 } from "lucide-react";
import type { AnalyticsSeriesPoint } from "./types";
import { AXIS_TICK, CHART_COLORS, GRID_STROKE, localizeDigits, plainNumber, tooltipProps } from "./chart-theme";

interface PatientFlowChartProps {
  data: AnalyticsSeriesPoint[];
}

export function PatientFlowChart({ data }: PatientFlowChartProps) {
  const t = useTranslations("DoctorDashboard.overview.charts");
  const locale = useLocale();
  const fmt = useMemo(() => plainNumber(locale), [locale]);
  const totalVisits = data.reduce((s, p) => s + p.appointments, 0);
  const totalDone = data.reduce((s, p) => s + p.completed, 0);
  const summary = `${t("patientFlow")}: ${t("total")} ${fmt(totalVisits)}، ${t("completed")} ${fmt(totalDone)}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className="flex h-full flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-xs"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
            <BarChart3 className="h-4.5 w-4.5" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-foreground">{t("patientFlow")}</h2>
            <p className="text-xs text-muted-foreground">{t("patientFlowSub")}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: CHART_COLORS.total }} aria-hidden />
            {t("total")}
          </span>
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: CHART_COLORS.completed }} aria-hidden />
            {t("completed")}
          </span>
        </div>
      </div>

      <div className="h-64 w-full" dir="ltr" role="img" aria-label={summary}>
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barGap={5}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={GRID_STROKE} strokeOpacity={0.7} />
              <XAxis dataKey="label" tick={AXIS_TICK} axisLine={false} tickLine={false} tickFormatter={(v) => localizeDigits(v, locale)} />
              <YAxis allowDecimals={false} tick={AXIS_TICK} axisLine={false} tickLine={false} width={30} tickFormatter={(v) => localizeDigits(v, locale)} />
              <Tooltip {...tooltipProps(locale)} labelFormatter={(l) => localizeDigits(String(l), locale)} formatter={(v) => fmt(Number(v))} />
              <Bar dataKey="appointments" name={t("total")} fill={CHART_COLORS.total} radius={[6, 6, 0, 0]} maxBarSize={22} />
              <Bar dataKey="completed" name={t("completed")} fill={CHART_COLORS.completed} radius={[6, 6, 0, 0]} maxBarSize={22} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">{t("noData")}</div>
        )}
      </div>
    </motion.div>
  );
}
