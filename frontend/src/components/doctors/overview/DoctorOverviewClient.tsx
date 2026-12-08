"use client";

import React, { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { createClient } from "@/lib/supabase/client";
import { CalendarDays, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { DoctorKpiCards } from "./DoctorKpiCards";
import { PatientFlowChart } from "./PatientFlowChart";
import { AppointmentStatusDonut } from "./AppointmentStatusDonut";
import { RevenueAreaChart } from "./RevenueAreaChart";
import { TodayQueueWidget } from "./TodayQueueWidget";
import { RecentPatientsTable } from "./RecentPatientsTable";
import { QuickActionsWidget } from "./QuickActionsWidget";
import type {
  AnalyticsRange,
  DoctorAnalyticsData,
  DashboardAppointmentItem,
} from "./types";

interface DoctorOverviewClientProps {
  doctorName: string;
  initialAnalytics: DoctorAnalyticsData;
  todayAppointments: DashboardAppointmentItem[];
  recentAppointments: DashboardAppointmentItem[];
}

export function DoctorOverviewClient({
  doctorName,
  initialAnalytics,
  todayAppointments,
  recentAppointments,
}: DoctorOverviewClientProps) {
  const t = useTranslations("DoctorDashboard.overview");
  const locale = useLocale();

  const [range, setRange] = useState<AnalyticsRange>(initialAnalytics.range);
  const [analytics, setAnalytics] =
    useState<DoctorAnalyticsData>(initialAnalytics);
  const [isLoadingRange, setIsLoadingRange] = useState(false);
  const [greetingKey, setGreetingKey] = useState<
    "goodMorning" | "goodAfternoon" | "goodEvening"
  >("goodMorning");

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreetingKey("goodMorning");
    else if (hour < 17) setGreetingKey("goodAfternoon");
    else setGreetingKey("goodEvening");
  }, []);

  const handleRangeChange = async (nextRange: AnalyticsRange) => {
    if (nextRange === range) return;
    setRange(nextRange);
    setIsLoadingRange(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.rpc("get_doctor_analytics", {
        p_range: nextRange,
      });
      if (!error && data) {
        setAnalytics(data as DoctorAnalyticsData);
      }
    } finally {
      setIsLoadingRange(false);
    }
  };

  const todayFormatted = new Intl.DateTimeFormat(
    locale === "fa" ? "fa-AF" : "en-US",
    {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  ).format(new Date());

  const ranges: { key: AnalyticsRange; label: string }[] = [
    { key: "today", label: t("ranges.today") },
    { key: "week", label: t("ranges.week") },
    { key: "month", label: t("ranges.month") },
    { key: "year", label: t("ranges.year") },
  ];

  return (
    <div className="space-y-6">
      {/* هدر: خوش‌آمدگویی داینامیک + فیلتر تاریخ و بازه زمانی */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t(`greeting.${greetingKey}`)}،{" "}
            <span className="text-teal-600 dark:text-teal-400">
              {doctorName}
            </span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center rounded-xl border border-border/70 bg-card p-1 shadow-xs">
            {ranges.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => handleRangeChange(item.key)}
                disabled={isLoadingRange}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                  range === item.key
                    ? "bg-teal-600 text-white shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
              </button>
            ))}
            {isLoadingRange && (
              <Loader2 className="mx-2 h-3.5 w-3.5 animate-spin text-teal-600" />
            )}
          </div>

          <div className="hidden items-center gap-2 rounded-xl border border-border/70 bg-card px-3.5 py-2 text-xs font-medium text-foreground shadow-xs sm:flex">
            <CalendarDays className="h-4 w-4 text-teal-600 dark:text-teal-400" />
            <span>{todayFormatted}</span>
          </div>
        </div>
      </div>

      {/* ردیف ۱: کارت‌های KPI */}
      <DoctorKpiCards kpis={analytics.kpis} />

      {/* ردیف ۲: چارت میله‌ای + چارت دونات + صف نوبت‌های امروز */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <PatientFlowChart data={analytics.series} />
        </div>
        <div className="lg:col-span-4">
          <AppointmentStatusDonut kpis={analytics.kpis} />
        </div>
        <div className="lg:col-span-3">
          <TodayQueueWidget appointments={todayAppointments} />
        </div>
      </div>

      {/* ردیف ۳: مریضان اخیر + چارت روند درآمد + دسترسی سریع */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <RecentPatientsTable appointments={recentAppointments} />
        </div>
        <div className="lg:col-span-4">
          <RevenueAreaChart
            data={analytics.series}
            totalRevenue={Number(analytics.kpis.total_revenue) || 0}
          />
        </div>
        <div className="lg:col-span-3">
          <QuickActionsWidget />
        </div>
      </div>
    </div>
  );
}