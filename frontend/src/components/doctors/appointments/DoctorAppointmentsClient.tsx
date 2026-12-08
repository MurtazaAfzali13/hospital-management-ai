"use client";

import React, { useMemo, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import {
  updateAppointmentStatus,
  recordAppointmentPayment,
  type DoctorAllowedStatus,
} from "@/actions/doctor-appointments";
import {
  CalendarClock,
  Search,
  Play,
  CheckCircle2,
  UserX,
  CreditCard,
  FileText,
  Phone,
  User,
  Loader2,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface DoctorAppointmentRow {
  id: string;
  patient_id: string;
  appointment_time: string;
  status: "pending" | "in_progress" | "completed" | "cancelled" | "no_show";
  reason: string | null;
  patient: {
    id: string;
    full_name: string;
    full_name_en: string | null;
    phone: string | null;
    age: number | null;
    gender: string | null;
    avatar_url: string | null;
  } | null;
  payment: {
    id: string;
    amount: number;
    status: "paid" | "unpaid" | "refunded";
    paid_at: string | null;
  } | null;
}

interface DoctorAppointmentsClientProps {
  initialAppointments: DoctorAppointmentRow[];
  defaultFee: number;
}

type DateFilter = "today" | "upcoming" | "past" | "all";
type StatusFilter = "all" | "pending" | "in_progress" | "completed" | "no_show";

export function DoctorAppointmentsClient({
  initialAppointments,
  defaultFee,
}: DoctorAppointmentsClientProps) {
  const t = useTranslations("DoctorDashboard.appointments");
  const tStatus = useTranslations("DoctorDashboard.overview.status");
  const locale = useLocale();
  const isRtl = locale === "fa";

  const [appointments, setAppointments] =
    useState<DoctorAppointmentRow[]>(initialAppointments);
  const [dateFilter, setDateFilter] = useState<DateFilter>("today");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // استیت برای مودال ثبت پرداخت
  const [payingAppt, setPayingAppt] = useState<DoctorAppointmentRow | null>(null);
  const [feeInput, setFeeInput] = useState<string>(String(defaultFee));

  const handleStatusChange = (id: string, nextStatus: DoctorAllowedStatus) => {
    setBusyId(id);
    startTransition(async () => {
      const res = await updateAppointmentStatus(id, nextStatus);
      if (res.success) {
        setAppointments((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, status: nextStatus } : item
          )
        );
      }
      setBusyId(null);
    });
  };

  const openPaymentModal = (appt: DoctorAppointmentRow) => {
    setPayingAppt(appt);
    setFeeInput(String(appt.payment?.amount ?? defaultFee));
  };

  const handleConfirmPayment = () => {
    if (!payingAppt) return;
    const amount = Number(feeInput);
    const targetId = payingAppt.id;
    setBusyId(targetId);

    startTransition(async () => {
      const res = await recordAppointmentPayment(targetId, amount);
      if (res.success) {
        setAppointments((prev) =>
          prev.map((item) =>
            item.id === targetId
              ? {
                  ...item,
                  payment: {
                    id: item.payment?.id ?? "temp",
                    amount: res.amount ?? amount,
                    status: "paid",
                    paid_at: new Date().toISOString(),
                  },
                }
              : item
          )
        );
        setPayingAppt(null);
      }
      setBusyId(null);
    });
  };

  const filteredAppointments = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      23,
      59,
      59,
      999
    );

    return appointments.filter((appt) => {
      const apptDate = new Date(appt.appointment_time);

      if (dateFilter === "today") {
        if (apptDate < startOfToday || apptDate > endOfToday) return false;
      } else if (dateFilter === "upcoming") {
        if (apptDate <= endOfToday) return false;
      } else if (dateFilter === "past") {
        if (apptDate >= startOfToday) return false;
      }

      if (statusFilter !== "all" && appt.status !== statusFilter) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const name = (appt.patient?.full_name ?? "").toLowerCase();
        const nameEn = (appt.patient?.full_name_en ?? "").toLowerCase();
        const phone = (appt.patient?.phone ?? "").toLowerCase();
        if (!name.includes(q) && !nameEn.includes(q) && !phone.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [appointments, dateFilter, statusFilter, searchQuery]);

  const formatTime = (iso: string) =>
    new Intl.DateTimeFormat(locale === "fa" ? "fa-AF" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat(locale === "fa" ? "fa-AF" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(iso));

  const formatCurrency = (amount: number) =>
    `${new Intl.NumberFormat(locale === "fa" ? "fa-AF" : "en-US").format(amount)} ${t("currency")}`;

  const dateTabs: { key: DateFilter; label: string }[] = [
    { key: "today", label: t("filters.today") },
    { key: "upcoming", label: t("filters.upcoming") },
    { key: "past", label: t("filters.past") },
    { key: "all", label: t("filters.all") },
  ];

  const statusTabs: { key: StatusFilter; label: string }[] = [
    { key: "all", label: t("filters.allStatuses") },
    { key: "pending", label: tStatus("pending") },
    { key: "in_progress", label: tStatus("in_progress") },
    { key: "completed", label: tStatus("completed") },
    { key: "no_show", label: tStatus("no_show") },
  ];

  return (
    <div className="space-y-6">
      {/* هدر صفحه */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {t("title")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="w-full rounded-xl border border-border/70 bg-card py-2 ps-9 pe-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
          />
        </div>
      </div>

      {/* فیلترهای تاریخ و وضعیت */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-xs md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {dateTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setDateFilter(tab.key)}
              className={cn(
                "rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all",
                dateFilter === tab.key
                  ? "bg-teal-600 text-white shadow-xs"
                  : "bg-muted/60 text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {statusTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={cn(
                "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                statusFilter === tab.key
                  ? "border-teal-600 bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300"
                  : "border-border/60 text-muted-foreground hover:bg-muted/50"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* لیست نوبت‌ها به ترتیب صف */}
      {filteredAppointments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-card py-16 text-center">
          <CalendarClock className="mb-3 h-10 w-10 text-teal-600/40" />
          <p className="text-sm font-medium text-foreground">{t("empty")}</p>
          <p className="mt-1 text-xs text-muted-foreground">{t("emptyHint")}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredAppointments.map((appt, index) => {
            const pName =
              !isRtl && appt.patient?.full_name_en
                ? appt.patient.full_name_en
                : appt.patient?.full_name ?? "—";
            const isPaid = appt.payment?.status === "paid";
            const isRowBusy = isPending && busyId === appt.id;

            return (
              <div
                key={appt.id}
                className={cn(
                  "flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-xs transition-all lg:flex-row lg:items-center lg:justify-between",
                  appt.status === "in_progress"
                    ? "border-sky-400/80 ring-1 ring-sky-400/30"
                    : "border-border/70"
                )}
              >
                {/* بخش راست: شماره صف، ساعت و مشخصات مریض */}
                <div className="flex items-start gap-4">
                  <div className="flex flex-col items-center justify-center rounded-xl bg-teal-50 px-3 py-2 text-center dark:bg-teal-950/50 min-w-[68px]">
                    <span className="text-[11px] font-bold text-teal-700 dark:text-teal-300">
                      {t("queueNumber", { num: index + 1 })}
                    </span>
                    <span className="mt-0.5 text-sm font-bold text-foreground">
                      {formatTime(appt.appointment_time)}
                    </span>
                    {dateFilter !== "today" && (
                      <span className="mt-0.5 text-[10px] text-muted-foreground">
                        {formatDate(appt.appointment_time)}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-foreground">
                        {pName}
                      </h3>
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          appt.status === "completed" &&
                            "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
                          appt.status === "in_progress" &&
                            "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
                          appt.status === "pending" &&
                            "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
                          (appt.status === "no_show" ||
                            appt.status === "cancelled") &&
                            "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                        )}
                      >
                        {tStatus(appt.status)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      {appt.patient?.phone && (
                        <span className="inline-flex items-center gap-1" dir="ltr">
                          <Phone className="h-3.5 w-3.5 text-teal-600" />
                          {appt.patient.phone}
                        </span>
                      )}
                      {(appt.patient?.age !== null || appt.patient?.gender) && (
                        <span className="inline-flex items-center gap-1">
                          <User className="h-3.5 w-3.5 text-teal-600" />
                          {appt.patient?.age ? `${appt.patient.age} ${t("years")}` : ""}
                          {appt.patient?.age && appt.patient?.gender ? " • " : ""}
                          {appt.patient?.gender ?? ""}
                        </span>
                      )}
                    </div>

                    {appt.reason && (
                      <p className="text-xs text-foreground/80">
                        <span className="font-medium text-muted-foreground">
                          {t("reason")}:{" "}
                        </span>
                        {appt.reason}
                      </p>
                    )}
                  </div>
                </div>

                {/* بخش چپ: وضعیت پرداخت + دکمه‌های تغییر وضعیت و پرونده */}
                <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                  {/* دکمه / بج پرداخت */}
                  {isPaid ? (
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 border border-emerald-200/70 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/50">
                      <Check className="h-3.5 w-3.5" />
                      {t("paid")} ({formatCurrency(Number(appt.payment?.amount ?? 0))})
                    </span>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isRowBusy}
                      onClick={() => openPaymentModal(appt)}
                      className="h-8 gap-1.5 rounded-xl border-amber-400/70 text-xs text-amber-700 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-950/40"
                    >
                      <CreditCard className="h-3.5 w-3.5" />
                      {t("recordPayment")}
                    </Button>
                  )}

                  {/* اکشن‌های تغییر وضعیت */}
                  {appt.status === "pending" && (
                    <>
                      <Button
                        size="sm"
                        disabled={isRowBusy}
                        onClick={() => handleStatusChange(appt.id, "in_progress")}
                        className="h-8 gap-1.5 rounded-xl bg-sky-600 text-xs text-white hover:bg-sky-700"
                      >
                        {isRowBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Play className="h-3.5 w-3.5" />
                        )}
                        {t("actions.startVisit")}
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isRowBusy}
                        onClick={() => handleStatusChange(appt.id, "no_show")}
                        className="h-8 gap-1.5 rounded-xl border-rose-300 text-xs text-rose-600 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-400"
                      >
                        <UserX className="h-3.5 w-3.5" />
                        {t("actions.noShow")}
                      </Button>
                    </>
                  )}

                  {appt.status === "in_progress" && (
                    <Button
                      size="sm"
                      disabled={isRowBusy}
                      onClick={() => handleStatusChange(appt.id, "completed")}
                      className="h-8 gap-1.5 rounded-xl bg-emerald-600 text-xs text-white hover:bg-emerald-700"
                    >
                      {isRowBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      {t("actions.completeVisit")}
                    </Button>
                  )}

                  {/* ورود به پرونده و ثبت نسخه */}
                  <Link
                    href={`/dashboard/doctor/patients/${appt.patient_id}?appointmentId=${appt.id}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-teal-600/10 px-3 text-xs font-semibold text-teal-700 transition-colors hover:bg-teal-600/20 dark:text-teal-300"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    {t("actions.openRecord")}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* مودال ساده و سریع ثبت پرداخت فیس ویزیت */}
      {payingAppt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
            <h3 className="text-lg font-bold text-foreground">
              {t("paymentModal.title")}
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {t("paymentModal.desc")}
            </p>

            <div className="mt-4 space-y-2">
              <label className="text-xs font-medium text-foreground">
                {t("paymentModal.amountLabel")} ({t("currency")})
              </label>
              <input
                type="number"
                min={0}
                value={feeInput}
                onChange={(e) => setFeeInput(e.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div className="mt-6 flex items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPayingAppt(null)}
                className="rounded-xl"
              >
                {t("paymentModal.cancel")}
              </Button>
              <Button
                size="sm"
                disabled={isPending}
                onClick={handleConfirmPayment}
                className="gap-1.5 rounded-xl bg-teal-600 text-white hover:bg-teal-700"
              >
                {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {t("paymentModal.confirm")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}