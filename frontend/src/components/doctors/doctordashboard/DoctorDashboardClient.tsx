"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { createClient } from "@/lib/supabase/client";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import {
  Users,
  CalendarCheck2,
  Wallet,
  Clock,
  CalendarDays,
  ArrowUpRight,
  Stethoscope,
  FileText,
  CreditCard,
  Settings,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type AnalyticsRange = "today" | "week" | "month" | "year";

export interface DoctorAnalyticsData {
  range: AnalyticsRange;
  kpis: {
    total_appointments: number;
    completed_appointments: number;
    pending_appointments: number;
    in_progress_appointments: number;
    no_show_appointments: number;
    total_revenue: number;
    unpaid_amount: number;
  };
  series: Array<{
    label: string;
    appointments: number;
    completed: number;
    revenue: number;
  }>;
}

export interface DashboardAppointmentItem {
  id: string;
  patient_id: string;
  appointment_time: string;
  status: "pending" | "in_progress" | "completed" | "cancelled" | "no_show";
  reason: string | null;
  patient: {
    full_name: string;
    full_name_en: string | null;
    phone: string | null;
    avatar_url: string | null;
  } | null;
}

interface DoctorDashboardClientProps {
  doctorName: string;
  initialAnalytics: DoctorAnalyticsData;
  todayAppointments: DashboardAppointmentItem[];
  recentAppointments: DashboardAppointmentItem[];
}

const STATUS_COLORS = {
  completed: "#10b981", // emerald
  in_progress: "#0ea5e9", // sky
  pending: "#f59e0b", // amber
  no_show: "#f43f5e", // rose
};

const cardVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.35, ease: "easeOut" as const },
  }),
};

export function DoctorDashboardClient({
  doctorName,
  initialAnalytics,
  todayAppointments,
  recentAppointments,
}: DoctorDashboardClientProps) {
  const t = useTranslations("DoctorDashboard.overview");
  const locale = useLocale();
  const isRtl = locale === "fa";

  const [range, setRange] = useState<AnalyticsRange>(initialAnalytics.range);
  const [analytics, setAnalytics] = useState<DoctorAnalyticsData>(initialAnalytics);
  const [isLoadingRange, setIsLoadingRange] = useState(false);
  const [greetingKey, setGreetingKey] = useState<
    "goodMorning" | "goodAfternoon" | "goodEvening"
  >("goodMorning");

  // تعیین خوش‌آمدگویی داینامیک بر اساس ساعت محلی کاربر
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreetingKey("goodMorning");
    else if (hour < 17) setGreetingKey("goodAfternoon");
    else setGreetingKey("goodEvening");
  }, []);

  // تغییر بازه زمانی و فراخوانی RPC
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

  const formatCurrency = (amount: number) => {
    return `${new Intl.NumberFormat(locale === "fa" ? "fa-AF" : "en-US").format(
      amount
    )} ${t("currency")}`;
  };

  const formatTime = (iso: string) => {
    return new Intl.DateTimeFormat(locale === "fa" ? "fa-AF" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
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

  // دیتای چارت دونات وضعیت نوبت‌ها
  const donutData = useMemo(() => {
    const { kpis } = analytics;
    return [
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
    ];
  }, [analytics, t]);

  const totalDonut = donutData.reduce((acc, item) => acc + item.value, 0);

  const kpiCards = [
    {
      title: t("kpi.totalAppointments"),
      value: analytics.kpis.total_appointments,
      sub: t("kpi.inSelectedPeriod"),
      icon: Users,
      cardClass:
        "bg-sky-50/90 border-sky-200/70 dark:bg-sky-950/30 dark:border-sky-800/50",
      iconWrap: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
    },
    {
      title: t("kpi.completedPatients"),
      value: analytics.kpis.completed_appointments,
      sub: t("kpi.visitedAndDischarged"),
      icon: CalendarCheck2,
      cardClass:
        "bg-emerald-50/90 border-emerald-200/70 dark:bg-emerald-950/30 dark:border-emerald-800/50",
      iconWrap: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
    },
    {
      title: t("kpi.revenue"),
      value: formatCurrency(Number(analytics.kpis.total_revenue) || 0),
      sub: `${t("kpi.unpaid")}: ${formatCurrency(
        Number(analytics.kpis.unpaid_amount) || 0
      )}`,
      icon: Wallet,
      cardClass:
        "bg-teal-50/90 border-teal-200/70 dark:bg-teal-950/30 dark:border-teal-800/50",
      iconWrap: "bg-teal-500/15 text-teal-600 dark:text-teal-400",
    },
    {
      title: t("kpi.pendingQueue"),
      value:
        (Number(analytics.kpis.pending_appointments) || 0) +
        (Number(analytics.kpis.in_progress_appointments) || 0),
      sub: `${analytics.kpis.in_progress_appointments} ${t("status.in_progress")}`,
      icon: Clock,
      cardClass:
        "bg-amber-50/90 border-amber-200/70 dark:bg-amber-950/30 dark:border-amber-800/50",
      iconWrap: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    },
  ];

  const ranges: { key: AnalyticsRange; label: string }[] = [
    { key: "today", label: t("ranges.today") },
    { key: "week", label: t("ranges.week") },
    { key: "month", label: t("ranges.month") },
    { key: "year", label: t("ranges.year") },
  ];

  return (
    <div className="space-y-6">
      {/* ردیف هدر: خوش‌آمدگویی داینامیک + تاریخ و فیلتر بازه زمانی */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t(`greeting.${greetingKey}`)}،{" "}
            <span className="text-teal-600 dark:text-teal-400">{doctorName}</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* فیلتر بازه زمانی (روزانه / هفته‌وار / ماهانه / سالانه) */}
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

          {/* باکس تاریخ امروز */}
          <div className="hidden sm:flex items-center gap-2 rounded-xl border border-border/70 bg-card px-3.5 py-2 text-xs font-medium text-foreground shadow-xs">
            <CalendarDays className="h-4 w-4 text-teal-600 dark:text-teal-400" />
            <span>{todayFormatted}</span>
          </div>
        </div>
      </div>

      {/* ردیف ۱: ۴ کارت KPI پاستلی */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              custom={i}
              initial="hidden"
              animate="visible"
              variants={cardVariants}
              className={cn(
                "flex items-center gap-4 rounded-2xl border p-5 shadow-xs transition-transform hover:-translate-y-0.5",
                card.cardClass
              )}
            >
              <div
                className={cn(
                  "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
                  card.iconWrap
                )}
              >
                <Icon className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">
                  {card.title}
                </p>
                <p className="mt-1 truncate text-2xl font-bold text-foreground">
                  {card.value}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                  {card.sub}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ردیف ۲: چارت میله‌ای + چارت دونات + نوبت‌های امروز */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* چارت ۱: روند مریضان (Bar Chart) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs lg:col-span-5"
        >
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                {t("charts.patientFlow")}
              </h2>
              <p className="text-xs text-muted-foreground">
                {t("charts.patientFlowSub")}
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-teal-600" />
                {t("charts.total")}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                {t("charts.completed")}
              </span>
            </div>
          </div>

          <div className="h-64 w-full" dir="ltr">
            {analytics.series.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.series} barGap={4}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="currentColor"
                    className="text-border/50"
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={30}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid var(--border)",
                      backgroundColor: "var(--card)",
                      color: "var(--foreground)",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="appointments"
                    name={t("charts.total")}
                    fill="#0d9488"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={22}
                  />
                  <Bar
                    dataKey="completed"
                    name={t("charts.completed")}
                    fill="#34d399"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={22}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                {t("charts.noData")}
              </div>
            )}
          </div>
        </motion.div>

        {/* چارت ۲: وضعیت نوبت‌ها (Donut Chart) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs lg:col-span-4"
        >
          <h2 className="text-base font-semibold text-foreground">
            {t("charts.statusOverview")}
          </h2>
          <p className="mb-3 text-xs text-muted-foreground">
            {t("charts.statusOverviewSub")}
          </p>

          <div className="flex flex-col items-center sm:flex-row sm:justify-between gap-4">
            <div className="relative h-52 w-52 shrink-0" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={
                      totalDonut > 0
                        ? donutData
                        : [{ name: "Empty", value: 1, color: "#e2e8f0" }]
                    }
                    dataKey="value"
                    nameKey="name"
                    innerRadius={58}
                    outerRadius={82}
                    paddingAngle={totalDonut > 0 ? 3 : 0}
                    strokeWidth={0}
                  >
                    {(totalDonut > 0
                      ? donutData
                      : [{ color: "#cbd5e1" }]
                    ).map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  {totalDonut > 0 && <Tooltip />}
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

            <div className="flex-1 space-y-2.5 w-full">
              {donutData.map((item) => {
                const pct =
                  totalDonut > 0
                    ? Math.round((item.value / totalDonut) * 100)
                    : 0;
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-muted-foreground">{item.name}</span>
                    </div>
                    <span className="font-semibold text-foreground">
                      {pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* ویجت نوبت‌های پیش‌رو (صف امروز) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="flex flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-xs lg:col-span-3"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">
              {t("upcoming.title")}
            </h2>
            <Link
              href="/dashboard/doctor/appointments"
              className="text-xs font-medium text-teal-600 hover:underline dark:text-teal-400"
            >
              {t("viewAll")}
            </Link>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto max-h-64">
            {todayAppointments.length === 0 ? (
              <div className="flex h-44 flex-col items-center justify-center text-center text-xs text-muted-foreground">
                <CalendarCheck2 className="mb-2 h-8 w-8 text-teal-600/40" />
                {t("upcoming.empty")}
              </div>
            ) : (
              todayAppointments.map((appt, idx) => {
                const pName =
                  !isRtl && appt.patient?.full_name_en
                    ? appt.patient.full_name_en
                    : appt.patient?.full_name ?? "—";
                return (
                  <Link
                    key={appt.id}
                    href={`/dashboard/doctor/patients/${appt.patient_id}`}
                    className="flex items-center gap-3 rounded-xl border border-border/50 bg-background/60 p-2.5 transition-colors hover:border-teal-500/40 hover:bg-teal-50/40 dark:hover:bg-teal-950/20"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-600/15 text-xs font-bold text-teal-700 dark:text-teal-300">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-foreground">
                        {pName}
                      </p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {formatTime(appt.appointment_time)} •{" "}
                        {appt.reason || t("upcoming.generalVisit")}
                      </p>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  </Link>
                );
              })
            )}
          </div>
        </motion.div>
      </div>

      {/* ردیف ۳: جدول مریضان اخیر + چارت روند درآمد + دسترسی سریع */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* جدول مریضان اخیر */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs lg:col-span-5"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">
              {t("recentPatients.title")}
            </h2>
            <Link
              href="/dashboard/doctor/patients"
              className="text-xs font-medium text-teal-600 hover:underline dark:text-teal-400"
            >
              {t("viewAll")}
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead>
                <tr className="border-b border-border/60 text-muted-foreground">
                  <th className="pb-2.5 text-start font-medium">
                    {t("recentPatients.name")}
                  </th>
                  <th className="pb-2.5 text-start font-medium">
                    {t("recentPatients.reason")}
                  </th>
                  <th className="pb-2.5 text-start font-medium">
                    {t("recentPatients.status")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {recentAppointments.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="py-8 text-center text-muted-foreground"
                    >
                      {t("recentPatients.empty")}
                    </td>
                  </tr>
                ) : (
                  recentAppointments.map((item) => {
                    const pName =
                      !isRtl && item.patient?.full_name_en
                        ? item.patient.full_name_en
                        : item.patient?.full_name ?? "—";
                    return (
                      <tr
                        key={item.id}
                        className="transition-colors hover:bg-muted/40"
                      >
                        <td className="py-2.5 font-medium text-foreground">
                          <Link
                            href={`/dashboard/doctor/patients/${item.patient_id}`}
                            className="hover:text-teal-600 hover:underline"
                          >
                            {pName}
                          </Link>
                        </td>
                        <td className="max-w-[140px] truncate py-2.5 text-muted-foreground">
                          {item.reason || "—"}
                        </td>
                        <td className="py-2.5">
                          <span
                            className={cn(
                              "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                              item.status === "completed" &&
                                "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
                              item.status === "in_progress" &&
                                "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
                              item.status === "pending" &&
                                "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
                              (item.status === "no_show" ||
                                item.status === "cancelled") &&
                                "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                            )}
                          >
                            {t(`status.${item.status}`)}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* چارت ۳: روند درآمد (Area Chart) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.35 }}
          className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs lg:col-span-4"
        >
          <div className="mb-3 flex items-start justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                {t("charts.revenueOverview")}
              </h2>
              <p className="text-xs text-muted-foreground">
                {t("charts.revenueSub")}
              </p>
            </div>
            <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              {formatCurrency(Number(analytics.kpis.total_revenue) || 0)}
            </span>
          </div>

          <div className="h-52 w-full" dir="ltr">
            {analytics.series.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.series}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="currentColor"
                    className="text-border/50"
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={40}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid var(--border)",
                      backgroundColor: "var(--card)",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name={t("kpi.revenue")}
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#revGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                {t("charts.noData")}
              </div>
            )}
          </div>
        </motion.div>

        {/* دسترسی سریع (Quick Actions) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs lg:col-span-3"
        >
          <h2 className="mb-4 text-base font-semibold text-foreground">
            {t("quickActions.title")}
          </h2>
          <div className="space-y-2.5">
            <Link
              href="/dashboard/doctor/appointments"
              className="flex items-center gap-3 rounded-xl bg-sky-50 px-3.5 py-3 text-xs font-semibold text-sky-800 transition-colors hover:bg-sky-100 dark:bg-sky-950/40 dark:text-sky-200 dark:hover:bg-sky-950/70"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500 text-white">
                <Stethoscope className="h-4 w-4" />
              </span>
              {t("quickActions.manageQueue")}
            </Link>

            <Link
              href="/dashboard/doctor/patients"
              className="flex items-center gap-3 rounded-xl bg-emerald-50 px-3.5 py-3 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-200 dark:hover:bg-emerald-950/70"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-white">
                <FileText className="h-4 w-4" />
              </span>
              {t("quickActions.patientRecords")}
            </Link>

            <Link
              href="/dashboard/doctor/earnings"
              className="flex items-center gap-3 rounded-xl bg-amber-50 px-3.5 py-3 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-200 dark:hover:bg-amber-950/70"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-white">
                <CreditCard className="h-4 w-4" />
              </span>
              {t("quickActions.payments")}
            </Link>

            <Link
              href="/dashboard/doctor/settings"
              className="flex items-center gap-3 rounded-xl bg-violet-50 px-3.5 py-3 text-xs font-semibold text-violet-800 transition-colors hover:bg-violet-100 dark:bg-violet-950/40 dark:text-violet-200 dark:hover:bg-violet-950/70"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500 text-white">
                <Settings className="h-4 w-4" />
              </span>
              {t("quickActions.profileSettings")}
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}