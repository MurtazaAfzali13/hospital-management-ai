"use client";

import React, { useMemo } from "react";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { PieChart as PieChartIcon } from "lucide-react";
import type { DoctorAnalyticsData } from "./types";

interface AppointmentStatusDonutProps {
  kpis: DoctorAnalyticsData["kpis"];
}

const STATUS_COLORS = {
  completed: "#10b981",
  in_progress: "#0ea5e9",
  pending: "#f59e0b",
  no_show: "#f43f5e",
};

export function AppointmentStatusDonut({ kpis }: AppointmentStatusDonutProps) {
  const t = useTranslations("DoctorDashboard.overview");

  const donutData = useMemo(
    () => [
      {
        key: "completed",
        name: t("status.completed"),
        value: Number(kpis.completed_appointments) || 0,
        color: STATUS_COLORS.completed,
      },
      {
        key: "in_progress",
        name: t("status.in_progress"),
        value: Number(kpis.in_progress_appointments) || 0,
        color: STATUS_COLORS.in_progress,
      },
      {
        key: "pending",
        name: t("status.pending"),
        value: Number(kpis.pending_appointments) || 0,
        color: STATUS_COLORS.pending,
      },
      {
        key: "no_show",
        name: t("status.no_show"),
        value: Number(kpis.no_show_appointments) || 0,
        color: STATUS_COLORS.no_show,
      },
    ],
    [kpis, t]
  );

  const totalDonut = donutData.reduce((sum, item) => sum + item.value, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="flex flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-xs"
    >
      <div className="mb-3 flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
          <PieChartIcon className="h-4.5 w-4.5" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-foreground">
            {t("charts.statusOverview")}
          </h2>
          <p className="text-xs text-muted-foreground">
            {t("charts.statusOverviewSub")}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="relative h-52 w-52 shrink-0" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={
                  totalDonut > 0
                    ? donutData
                    : [{ name: "Empty", value: 1, color: "#cbd5e1" }]
                }
                dataKey="value"
                nameKey="name"
                innerRadius={58}
                outerRadius={82}
                paddingAngle={totalDonut > 0 ? 3 : 0}
                strokeWidth={0}
              >
                {(totalDonut > 0 ? donutData : [{ color: "#cbd5e1" }]).map(
                  (entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  )
                )}
              </Pie>
              {totalDonut > 0 && (
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid var(--border)",
                    backgroundColor: "var(--card)",
                    color: "var(--foreground)",
                    fontSize: "12px",
                  }}
                />
              )}
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xs text-muted-foreground">
              {t("charts.total")}
            </span>
            <span className="text-2xl font-bold text-foreground">
              {totalDonut}
            </span>
          </div>
        </div>

        <div className="w-full flex-1 space-y-3">
          {donutData.map((item) => {
            const pct =
              totalDonut > 0 ? Math.round((item.value / totalDonut) * 100) : 0;
            return (
              <div
                key={item.key}
                className="flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-muted-foreground">{item.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">({item.value})</span>
                  <span className="min-w-[32px] text-end font-semibold text-foreground">
                    {pct}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}