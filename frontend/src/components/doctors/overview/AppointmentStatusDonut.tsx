"use client";

import React, { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { PieChart as PieChartIcon } from "lucide-react";
import type { DoctorAnalyticsData } from "./types";
import { CHART_COLORS, plainNumber, tooltipProps } from "./chart-theme";
import { buildDonutSlices } from "./donut-data"

interface AppointmentStatusDonutProps {
  kpis: DoctorAnalyticsData["kpis"];
}

export function AppointmentStatusDonut({ kpis }: AppointmentStatusDonutProps) {
  const t = useTranslations("DoctorDashboard.overview");
  const locale = useLocale();
  const fmt = useMemo(() => plainNumber(locale), [locale]);

  const { slices, total } = useMemo(() => buildDonutSlices(kpis), [kpis]);
  const items = slices.map((s) => ({ ...s, name: t(`status.${s.key}`) }));
  const hasData = total > 0;
  const visible = items.filter((i) => i.value > 0);
  const summary = `${t("charts.statusOverview")}: ${visible.map((i) => `${i.name} ${fmt(i.value)}`).join("، ") || t("charts.noData")}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="flex h-full flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-xs"
    >
      <div className="mb-3 flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
          <PieChartIcon className="h-4.5 w-4.5" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-foreground">{t("charts.statusOverview")}</h2>
          <p className="text-xs text-muted-foreground">{t("charts.statusOverviewSub")}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="relative h-52 w-52 shrink-0" dir="ltr" role="img" aria-label={summary}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={hasData ? visible : [{ name: "Empty", value: 1, color: CHART_COLORS.empty }]}
                dataKey="value"
                nameKey="name"
                innerRadius={58}
                outerRadius={82}
                paddingAngle={hasData && visible.length > 1 ? 3 : 0}
                strokeWidth={0}
              >
                {(hasData ? visible : [{ color: CHART_COLORS.empty }]).map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Pie>
              {hasData && <Tooltip {...tooltipProps(locale)} formatter={(v) => fmt(Number(v))} />}
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xs text-muted-foreground">{t("charts.total")}</span>
            <span className="text-2xl font-bold text-foreground">{fmt(total)}</span>
          </div>
        </div>

        <ul className="w-full flex-1 space-y-3">
          {items.map((item) => {
            const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
            return (
              <li key={item.key} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color }} aria-hidden />
                  <span className="text-muted-foreground">{item.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">({fmt(item.value)})</span>
                  <span className="min-w-[36px] text-end font-semibold text-foreground">{fmt(pct)}%</span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </motion.div>
  );
}
