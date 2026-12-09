"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "@/i18n/routing";
import { useAuth } from "@/components/layout/AuthContext";
import { createClient } from "@/lib/supabase/client";
import { CalendarDays, Loader2, Radio, X } from "lucide-react";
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
  doctorId: string;
  doctorName: string;
  initialAnalytics: DoctorAnalyticsData;
  todayAppointments: DashboardAppointmentItem[];
  recentAppointments: DashboardAppointmentItem[];
}

function normalizePatient(
  patient: DashboardAppointmentItem["patient"] | DashboardAppointmentItem["patient"][] | null
): DashboardAppointmentItem["patient"] {
  if (!patient) return null;
  return Array.isArray(patient) ? patient[0] ?? null : patient;
}

export function DoctorOverviewClient({
  doctorId,
  doctorName,
  initialAnalytics,
  todayAppointments: initialToday,
  recentAppointments: initialRecent,
}: DoctorOverviewClientProps) {
  const t = useTranslations("DoctorDashboard.overview");
  const tLive = useTranslations("DoctorDashboard.realtime");
  const locale = useLocale();
  const router = useRouter();
  const { user } = useAuth();
  const resolvedDoctorId = doctorId || user?.id || "";

  const [range, setRange] = useState<AnalyticsRange>(initialAnalytics.range);
  const [analytics, setAnalytics] =
    useState<DoctorAnalyticsData>(initialAnalytics);
  const [todayAppointments, setTodayAppointments] =
    useState<DashboardAppointmentItem[]>(initialToday);
  const [recentAppointments, setRecentAppointments] =
    useState<DashboardAppointmentItem[]>(initialRecent);
  const [isLoadingRange, setIsLoadingRange] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [greetingKey, setGreetingKey] = useState<
    "goodMorning" | "goodAfternoon" | "goodEvening"
  >("goodMorning");
  const rangeRef = useRef(range);

  useEffect(() => {
    rangeRef.current = range;
  }, [range]);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreetingKey("goodMorning");
    else if (hour < 17) setGreetingKey("goodAfternoon");
    else setGreetingKey("goodEvening");
  }, []);

  useEffect(() => {
    setAnalytics(initialAnalytics);
  }, [initialAnalytics]);

  useEffect(() => {
    setTodayAppointments(initialToday);
  }, [initialToday]);

  useEffect(() => {
    setRecentAppointments(initialRecent);
  }, [initialRecent]);

  const refreshDashboardData = useCallback(
    async (activeRange: AnalyticsRange) => {
      if (!resolvedDoctorId) return;

      const supabase = createClient();
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);
      const endOfToday = new Date();
      endOfToday.setHours(23, 59, 59, 999);

      const [analyticsRes, todayRes, recentRes] = await Promise.all([
        supabase.rpc("get_doctor_analytics", { p_range: activeRange }),
        supabase
          .from("appointments")
          .select(
            `
            id,
            patient_id,
            appointment_time,
            status,
            reason,
            patient:profiles!appointments_patient_id_fkey(full_name, full_name_en, phone, avatar_url)
          `
          )
          .eq("doctor_id", resolvedDoctorId)
          .gte("appointment_time", startOfToday.toISOString())
          .lte("appointment_time", endOfToday.toISOString())
          .in("status", ["pending", "in_progress"])
          .order("appointment_time", { ascending: true })
          .limit(6),
        supabase
          .from("appointments")
          .select(
            `
            id,
            patient_id,
            appointment_time,
            status,
            reason,
            patient:profiles!appointments_patient_id_fkey(full_name, full_name_en, phone, avatar_url)
          `
          )
          .eq("doctor_id", resolvedDoctorId)
          .order("appointment_time", { ascending: false })
          .limit(5),
      ]);

      if (!analyticsRes.error && analyticsRes.data) {
        setAnalytics(analyticsRes.data as DoctorAnalyticsData);
      }

      if (!todayRes.error) {
        const rows = ((todayRes.data ?? []) as any[]).map((row) => ({
          ...row,
          patient: normalizePatient(row.patient),
        }));
        setTodayAppointments(rows as DashboardAppointmentItem[]);
      }

      if (!recentRes.error) {
        const rows = ((recentRes.data ?? []) as any[]).map((row) => ({
          ...row,
          patient: normalizePatient(row.patient),
        }));
        setRecentAppointments(rows as DashboardAppointmentItem[]);
      }
    },
    [resolvedDoctorId]
  );

  useEffect(() => {
    if (!resolvedDoctorId) return;

    const supabase = createClient();
    const channel = supabase
      .channel(`doctor-overview-appointments:${resolvedDoctorId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "appointments",
          filter: `doctor_id=eq.${resolvedDoctorId}`,
        },
        async (payload) => {
          if (payload.eventType === "INSERT") {
            setToastVisible(true);
          }

          await refreshDashboardData(rangeRef.current);
          router.refresh();
        }
      )
      .subscribe((status) => {
        setIsLive(status === "SUBSCRIBED");
      });

    return () => {
      setIsLive(false);
      void supabase.removeChannel(channel);
    };
  }, [resolvedDoctorId, refreshDashboardData, router]);

  useEffect(() => {
    if (!toastVisible) return;
    const timer = window.setTimeout(() => setToastVisible(false), 4500);
    return () => window.clearTimeout(timer);
  }, [toastVisible]);

  const handleRangeChange = async (nextRange: AnalyticsRange) => {
    if (nextRange === range) return;
    setRange(nextRange);
    setIsLoadingRange(true);
    try {
      await refreshDashboardData(nextRange);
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
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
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
              <p className="text-sm font-semibold text-foreground">
                {tLive("newAppointmentTitle")}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {tLive("newAppointmentDesc")}
              </p>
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

      {/* هدر: خوش‌آمدگویی داینامیک + فیلتر تاریخ و بازه زمانی */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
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
            <span className="text-teal-600 dark:text-teal-400">
              {doctorName}
            </span>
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
                disabled={isLoadingRange}
                className={cn(
                  "relative rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                  range === item.key
                    ? "text-white"
                    : "text-muted-foreground hover:text-foreground"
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
    </motion.div>
  );
}
