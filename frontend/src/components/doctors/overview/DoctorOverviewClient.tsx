"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/components/layout/AuthContext";
import { createClient } from "@/lib/supabase/client";
import { CalendarDays, Loader2, Radio, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatClinicDate, greetingKeyFor } from "@/lib/doctor/clinic-time";
import { fetchOverviewData } from "@/lib/doctor/overview-data";
import { createOverviewController, type OverviewController } from "@/lib/doctor/overview-controller";
import { useClinicNow } from "@/components/doctors/common/useClinicNow";
import { DoctorKpiCards } from "./DoctorKpiCards";
import { PatientFlowChart } from "./PatientFlowChart";
import { AppointmentStatusDonut } from "./AppointmentStatusDonut";
import { RevenueAreaChart } from "./RevenueAreaChart";
import { TodayQueueWidget } from "./TodayQueueWidget";
import { RecentPatientsTable } from "./RecentPatientsTable";
import { QuickActionsWidget } from "./QuickActionsWidget";
import type { AnalyticsRange, DoctorAnalyticsData, DashboardAppointmentItem } from "./types";

interface DoctorOverviewClientProps {
  doctorId: string;
  doctorName: string;
  initialAnalytics: DoctorAnalyticsData;
  todayAppointments: DashboardAppointmentItem[];
  recentAppointments: DashboardAppointmentItem[];
  /** server timestamp: first client render uses it, so SSR and hydration produce identical text */
  serverNow: string;
  initialLoadFailed?: boolean;
}

export function DoctorOverviewClient({
  doctorId,
  doctorName,
  initialAnalytics,
  todayAppointments: initialToday,
  recentAppointments: initialRecent,
  serverNow,
  initialLoadFailed = false,
}: DoctorOverviewClientProps) {
  const t = useTranslations("DoctorDashboard.overview");
  const tLive = useTranslations("DoctorDashboard.realtime");
  const locale = useLocale();
  const { user } = useAuth();
  const resolvedDoctorId = doctorId || user?.id || "";
  const supabase = useMemo(() => createClient(), []);
  const now = useClinicNow(serverNow);

  // The props are the INITIAL snapshot only. After mount the controller owns the data:
  // no prop->state sync effects and no router.refresh() (they used to reset the selected range to "month").
  const [range, setRange] = useState<AnalyticsRange>(initialAnalytics.range);
  const [analytics, setAnalytics] = useState<DoctorAnalyticsData>(initialAnalytics);
  const [todayAppointments, setTodayAppointments] = useState<DashboardAppointmentItem[]>(initialToday);
  const [recentAppointments, setRecentAppointments] = useState<DashboardAppointmentItem[]>(initialRecent);
  const [isLoadingRange, setIsLoadingRange] = useState(false);
  const [loadFailed, setLoadFailed] = useState(initialLoadFailed);
  const [isLive, setIsLive] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);

  const controllerRef = useRef<OverviewController | null>(null);
  const rangeRef = useRef(range);
  rangeRef.current = range;

  // data controller (latest-wins + debounce live in overview-controller.ts, unit-tested without React)
  useEffect(() => {
    if (!resolvedDoctorId) return;
    const controller = createOverviewController({
      initialRange: rangeRef.current,
      fetchData: (r) => fetchOverviewData(supabase, resolvedDoctorId, r),
      onData: (parts) => {
        if (parts.analytics) setAnalytics(parts.analytics);
        if (parts.today) setTodayAppointments(parts.today);
        if (parts.recent) setRecentAppointments(parts.recent);
      },
      onLoading: setIsLoadingRange,
      onError: setLoadFailed,
    });
    controllerRef.current = controller;
    return () => { controller.dispose(); controllerRef.current = null; };
  }, [supabase, resolvedDoctorId]);

  // realtime: filtered by doctor, cleaned up on unmount, bursts debounced into one refresh
  useEffect(() => {
    if (!resolvedDoctorId) return;
    const channel = supabase
      .channel(`doctor-overview:${resolvedDoctorId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "appointments", filter: `doctor_id=eq.${resolvedDoctorId}` },
        (payload) => {
          if (payload.eventType === "INSERT") setToastVisible(true);
          controllerRef.current?.refreshSoon();
        }
      )
      .subscribe((status) => {
        setIsLive(status === "SUBSCRIBED");
        // (re)connected: catch up on anything missed while offline or between SSR and subscribe
        if (status === "SUBSCRIBED") controllerRef.current?.refreshSoon();
      });
    return () => { setIsLive(false); void supabase.removeChannel(channel); };
  }, [supabase, resolvedDoctorId]);

  useEffect(() => {
    if (!toastVisible) return;
    const timer = window.setTimeout(() => setToastVisible(false), 4500);
    return () => window.clearTimeout(timer);
  }, [toastVisible]);

  const handleRangeChange = (next: AnalyticsRange) => {
    if (next === range) return;
    setRange(next);
    void controllerRef.current?.changeRange(next);
  };

  const greetingKey = greetingKeyFor(now);
  const todayFormatted = formatClinicDate(now, locale, { weekday: "short", day: "numeric", month: "short", year: "numeric" });

  const ranges: { key: AnalyticsRange; label: string }[] = [
    { key: "today", label: t("ranges.today") },
    { key: "week", label: t("ranges.week") },
    { key: "month", label: t("ranges.month") },
    { key: "year", label: t("ranges.year") },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }} className="space-y-6">
      <AnimatePresence>
        {toastVisible && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="fixed top-20 end-4 z-50 flex max-w-sm items-start gap-3 rounded-2xl border border-teal-500/30 bg-card px-4 py-3 shadow-lg"
            role="status"
          >
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-500/15 text-teal-600 dark:text-teal-400">
              <Radio className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground">{tLive("newAppointmentTitle")}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{tLive("newAppointmentDesc")}</p>
            </div>
            <button
              type="button"
              onClick={() => setToastVisible(false)}
              className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label={tLive("dismiss")}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {loadFailed && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200"
        >
          <span>{t("loadError")}</span>
          <button
            type="button"
            onClick={() => void controllerRef.current?.refreshNow()}
            className="rounded-lg px-2.5 py-1 font-semibold hover:bg-amber-500/20"
          >
            {t("retry")}
          </button>
        </div>
      )}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          {/* min-h reserves the badge's height so the heading does not jump when "Live" appears (CLS) */}
          <div className="mb-1.5 flex min-h-6 flex-wrap items-center gap-2">
            {isLive && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                {tLive("live")}
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t(`greeting.${greetingKey}`)}
            {locale === "fa" ? "، " : ", "}
            <span className="text-teal-600 dark:text-teal-400">{doctorName}</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative inline-flex items-center rounded-xl border border-border/70 bg-card p-1 shadow-xs">
            {ranges.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => handleRangeChange(item.key)}
                aria-pressed={range === item.key}
                className={cn(
                  "relative rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                  range === item.key ? "text-white" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {range === item.key && (
                  <motion.span
                    layoutId="doctor-range-pill"
                    className="absolute inset-0 rounded-lg bg-teal-600 shadow-xs"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            ))}
            {/* fixed-size slot: the spinner never changes the width of the pill group */}
            <span className="mx-1 flex h-3.5 w-3.5 items-center justify-center" aria-hidden={!isLoadingRange}>
              {isLoadingRange && <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-600" />}
            </span>
          </div>

          <div className="hidden items-center gap-2 rounded-xl border border-border/70 bg-card px-3.5 py-2 text-xs font-medium text-foreground shadow-xs sm:flex">
            <CalendarDays className="h-4 w-4 text-teal-600 dark:text-teal-400" />
            <span>{todayFormatted}</span>
          </div>
        </div>
      </div>

      <DoctorKpiCards kpis={analytics.kpis} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5"><PatientFlowChart data={analytics.series} /></div>
        <div className="lg:col-span-4"><AppointmentStatusDonut kpis={analytics.kpis} /></div>
        <div className="lg:col-span-3"><TodayQueueWidget appointments={todayAppointments} /></div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5"><RecentPatientsTable appointments={recentAppointments} /></div>
        <div className="lg:col-span-4">
          <RevenueAreaChart data={analytics.series} totalRevenue={Number(analytics.kpis.total_revenue) || 0} />
        </div>
        <div className="lg:col-span-3"><QuickActionsWidget /></div>
      </div>
    </motion.div>
  );
}
