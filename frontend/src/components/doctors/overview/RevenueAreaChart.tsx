"use client";

import React, { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { TrendingUp } from "lucide-react";
import type { AnalyticsSeriesPoint } from "./types";
import { AXIS_TICK, CHART_COLORS, GRID_STROKE, compactNumber, localizeDigits, plainNumber, tooltipProps } from "./chart-theme";

interface RevenueAreaChartProps {
  data: AnalyticsSeriesPoint[];
  totalRevenue: number;
}

export function RevenueAreaChart({ data, totalRevenue }: RevenueAreaChartProps) {
  const t = useTranslations("DoctorDashboard.overview");
  const locale = useLocale();
  const fmt = useMemo(() => plainNumber(locale), [locale]);
  const compact = useMemo(() => compactNumber(locale), [locale]);
  const currency = t("currency");
  const formattedTotal = `${fmt(totalRevenue)} ${currency}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="flex h-full flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-xs"
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <TrendingUp className="h-4.5 w-4.5" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-foreground">{t("charts.revenueOverview")}</h2>
            <p className="text-xs text-muted-foreground">{t("charts.revenueSub")}</p>
          </div>
        </div>

        <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
          <bdi>{formattedTotal}</bdi>
        </span>
      </div>

      <div className="h-56 w-full" dir="ltr" role="img" aria-label={`${t("charts.revenueOverview")}: ${formattedTotal}`}>
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="doctorRevGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS.revenue} stopOpacity={0.35} />
                  <stop offset="95%" stopColor={CHART_COLORS.revenue} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={GRID_STROKE} strokeOpacity={0.7} />
              <XAxis dataKey="label" tick={AXIS_TICK} axisLine={false} tickLine={false} tickFormatter={(v) => localizeDigits(v, locale)} />
              {/* compact ticks (12K / ۱۲ هزار) so large amounts never get clipped */}
              <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={52} tickFormatter={(v) => compact(Number(v))} />
              <Tooltip
                {...tooltipProps(locale)}
                labelFormatter={(l) => localizeDigits(String(l), locale)}
                formatter={(v) => `${fmt(Number(v))} ${currency}`}
              />
              <Area type="monotone" dataKey="revenue" name={t("kpi.revenue")} stroke={CHART_COLORS.revenue} strokeWidth={2.5} fillOpacity={1} fill="url(#doctorRevGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">{t("charts.noData")}</div>
        )}
      </div>
    </motion.div>
  );
}
