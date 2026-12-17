"use client";

import React, { useEffect, useMemo, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Link, usePathname, useRouter } from "@/i18n/routing";
import { useAuth } from "@/components/layout/AuthContext";
import { createClient } from "@/lib/supabase/client";
import { updateAppointmentStatus, recordAppointmentPayment, type DoctorAllowedStatus } from "@/actions/doctor-appointments";
import { CalendarClock, Search, Play, CheckCircle2, UserX, CreditCard, FileText, Phone, User, Loader2, Check, Radio, X, AlertCircle, Undo2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { formatClinicDate, formatClinicTime } from "@/lib/doctor/clinic-time";
import { parseAmountInput } from "@/lib/doctor/amount";
import { runAction } from "@/lib/doctor/forms/core";
import {
  APPOINTMENTS_PAGE_SIZE, DATE_RANGES, STATUS_FILTERS, appointmentsSearchParams,
  type AppointmentsQuery, type DateRange, type DoctorAppointmentRow, type StatusFilter,
} from "@/lib/doctor/appointments-list";
import { useRealtimeRefresh } from "@/components/doctors/common/useRealtimeRefresh";
import { useDebouncedSearch } from "@/components/doctors/common/useDebouncedSearch";
import { ListPagination } from "@/components/doctors/common/ListPagination";
import { PaymentDialog } from "./PaymentDialog"

export type { DoctorAppointmentRow };

interface DoctorAppointmentsClientProps {
  doctorId: string;
  /** one SERVER-rendered page; the server is the source of truth (filters, search and paging live in the URL) */
  items: DoctorAppointmentRow[];
  total: number;
  page: number;
  pageCount: number;
  query: AppointmentsQuery;
  defaultFee: number;
}

const BILLABLE = new Set(["in_progress", "completed"]);

export function DoctorAppointmentsClient({ doctorId, items, total, page, pageCount, query, defaultFee }: DoctorAppointmentsClientProps) {
  const t = useTranslations("DoctorDashboard.appointments");
  const tStatus = useTranslations("DoctorDashboard.overview.status");
  const tLive = useTranslations("DoctorDashboard.realtime");
  const tRecord = useTranslations("DoctorDashboard.patientRecord");
  const locale = useLocale();
  const isRtl = locale === "fa";
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();
  const resolvedDoctorId = doctorId || user?.id || "";
  const supabase = useMemo(() => createClient(), []);
  const [isNavigating, startNavigation] = useTransition();
  const [, startAction] = useTransition();

  // optimistic overlay on top of the server page; dropped as soon as fresh server data arrives
  const [overrides, setOverrides] = useState<Record<string, Partial<DoctorAppointmentRow>>>({});
  useEffect(() => { setOverrides({}); }, [items]);
  const rows = useMemo(() => items.map((r) => (overrides[r.id] ? { ...r, ...overrides[r.id] } : r)), [items, overrides]);

  const [busyIds, setBusyIds] = useState<ReadonlySet<string>>(new Set());
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [toastVisible, setToastVisible] = useState(false);
  const [paying, setPaying] = useState<DoctorAppointmentRow | null>(null);
  const [payBusy, setPayBusy] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  const navigate = (next: AppointmentsQuery) => {
    const qs = appointmentsSearchParams(next).toString();
    startNavigation(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };
  const { input, setInput } = useDebouncedSearch(query.q, (q) => navigate({ ...query, q, page: 1 }));

  const { isLive } = useRealtimeRefresh({
    supabase,
    channelName: `doctor-appointments:${resolvedDoctorId}`,
    enabled: Boolean(resolvedDoctorId),
    subscriptions: [
      { table: "appointments", filter: `doctor_id=eq.${resolvedDoctorId}` },
      { table: "payments", filter: `doctor_id=eq.${resolvedDoctorId}` },
    ],
    refresh: () => router.refresh(),
    onEvent: (p) => { if (p.table === "appointments" && p.eventType === "INSERT") setToastVisible(true); },
  });

  useEffect(() => {
    if (!toastVisible) return;
    const id = setTimeout(() => setToastVisible(false), 4500);
    return () => clearTimeout(id);
  }, [toastVisible]);

  const setBusy = (id: string, on: boolean) =>
    setBusyIds((prev) => { const n = new Set(prev); if (on) n.add(id); else n.delete(id); return n; });

  /** the outcome is unknown (the server may have saved), so re-read the truth; never while offline */
  const resync = () => { if (navigator.onLine) router.refresh(); };

  const handleStatusChange = (id: string, nextStatus: DoctorAllowedStatus) => {
    if (busyIds.has(id)) return;                                   // a second click on the same row can never start a second request
    setBusy(id, true);
    setRowErrors((prev) => { const { [id]: _drop, ...rest } = prev; return rest; });
    startAction(async () => {
      try {
        const outcome = await runAction(() => updateAppointmentStatus(id, nextStatus));
        if (!outcome.ok) {
          setRowErrors((prev) => ({ ...prev, [id]: t("errors.network") }));
          resync();
          return;
        }
        const res = outcome.value;
        if (res.success) setOverrides((prev) => ({ ...prev, [id]: { ...prev[id], status: nextStatus } }));
        else setRowErrors((prev) => ({ ...prev, [id]: t(`errors.${res.errorKey}`) }));
      } finally { setBusy(id, false); }
    });
  };

  const openPayment = (appt: DoctorAppointmentRow) => { setPaying(appt); setPayError(null); };
  const closePayment = () => { if (!payBusy) { setPaying(null); setPayError(null); } };

  const confirmPayment = (raw: string) => {
    if (!paying || payBusy) return;
    const amount = parseAmountInput(raw);
    if (amount === null) { setPayError(t("errors.invalidAmount")); return; }   // empty / text / negative never reach the server
    const target = paying.id;
    setPayBusy(true);
    setPayError(null);
    startAction(async () => {
      try {
        const outcome = await runAction(() => recordAppointmentPayment(target, amount));
        if (!outcome.ok) {
          setPayError(t("errors.network"));                        // the dialog and the typed amount stay
          resync();
          return;
        }
        const res = outcome.value;
        if (res.success) {
          setOverrides((prev) => ({ ...prev, [target]: { ...prev[target], payment: { id: res.paymentId, amount: res.amount, status: "paid", paid_at: res.paidAt } } }));
          setPaying(null);
        } else setPayError(t(`errors.${res.errorKey}`));
      } finally { setPayBusy(false); }
    });
  };

  // fresh data shows the payment was recorded after all: close the dialog so it is not sent twice
  useEffect(() => {
    if (!paying || payBusy) return;
    if (items.find((r) => r.id === paying.id)?.payment?.status === "paid") {
      setPaying(null);
      setPayError(null);
    }
  }, [items, paying, payBusy]);

  const formatCurrency = (amount: number) => `${new Intl.NumberFormat(locale === "fa" ? "fa-AF" : "en-US").format(amount)} ${t("currency")}`;

  const genderLabel = (gender: string) =>
    tRecord(gender === "male" ? "gender.male" : gender === "female" ? "gender.female" : "gender.other");

  const dateLabels: Record<DateRange, string> = { today: t("filters.today"), upcoming: t("filters.upcoming"), past: t("filters.past"), all: t("filters.all") };
  const statusLabels: Record<StatusFilter, string> = {
    all: t("filters.allStatuses"), pending: tStatus("pending"), in_progress: tStatus("in_progress"), completed: tStatus("completed"), no_show: tStatus("no_show"),
  };
  const offset = (page - 1) * APPOINTMENTS_PAGE_SIZE;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="space-y-6">
      <AnimatePresence>
        {toastVisible && (
          <motion.div
            initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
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
            <button type="button" onClick={() => setToastVisible(false)} className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground" aria-label={tLive("dismiss")}>
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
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
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
            className="w-full rounded-xl border border-border/70 bg-card py-2 ps-9 pe-9 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
          />
          {isNavigating && <Loader2 className="absolute top-1/2 end-3 h-4 w-4 -translate-y-1/2 animate-spin text-teal-600" aria-hidden />}
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-xs md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {DATE_RANGES.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={query.range === key}
              onClick={() => navigate({ ...query, range: key, page: 1 })}
              className={cn("relative rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors", query.range === key ? "bg-teal-600 text-white shadow-xs" : "bg-muted/60 text-muted-foreground hover:text-foreground")}
            >
              {dateLabels[key]}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_FILTERS.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={query.status === key}
              onClick={() => navigate({ ...query, status: key, page: 1 })}
              className={cn("rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors", query.status === key ? "border-teal-600 bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300" : "border-border/60 text-muted-foreground hover:bg-muted/50")}
            >
              {statusLabels[key]}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs font-medium text-muted-foreground">{t("totalCount", { count: total })}</p>

      {rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-card py-16 text-center">
          <CalendarClock className="mb-3 h-10 w-10 text-teal-600/40" />
          <p className="text-sm font-medium text-foreground">{t("empty")}</p>
          <p className="mt-1 text-xs text-muted-foreground">{t("emptyHint")}</p>
        </div>
      ) : (
        <div className={cn("space-y-3 transition-opacity", isNavigating && "opacity-60")} aria-busy={isNavigating}>
          {rows.map((appt, index) => {
            const pName = !isRtl && appt.patient?.full_name_en ? appt.patient.full_name_en : appt.patient?.full_name ?? "—";
            const paymentStatus = appt.payment?.status;
            const isRowBusy = busyIds.has(appt.id);
            const rowError = rowErrors[appt.id] ?? null;
            const canPay = BILLABLE.has(appt.status) && paymentStatus !== "paid" && paymentStatus !== "refunded";

            return (
              <div
                key={appt.id}
                className={cn(
                  "flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-xs transition-all hover:-translate-y-0.5 lg:flex-row lg:items-center lg:justify-between",
                  appt.status === "in_progress" ? "border-sky-400/80 ring-1 ring-sky-400/30" : "border-border/70"
                )}
              >
                <div className="flex items-start gap-4">
                  <div className="flex min-w-[68px] flex-col items-center justify-center rounded-xl bg-teal-50 px-3 py-2 text-center dark:bg-teal-950/50">
                    <span className="text-[11px] font-bold text-teal-700 dark:text-teal-300">{t("queueNumber", { num: offset + index + 1 })}</span>
                    <span className="mt-0.5 text-sm font-bold text-foreground">{formatClinicTime(appt.appointment_time, locale)}</span>
                    {query.range !== "today" && (
                      <span className="mt-0.5 text-[10px] text-muted-foreground">
                        {formatClinicDate(appt.appointment_time, locale, { year: "numeric", month: "short", day: "numeric" })}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-foreground">{pName}</h3>
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          appt.status === "completed" && "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
                          appt.status === "in_progress" && "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
                          appt.status === "pending" && "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
                          (appt.status === "no_show" || appt.status === "cancelled") && "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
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
                      {(appt.patient?.age != null || appt.patient?.gender) && (
                        <span className="inline-flex items-center gap-1">
                          <User className="h-3.5 w-3.5 text-teal-600" />
                          {appt.patient?.age != null ? `${appt.patient.age} ${t("years")}` : ""}
                          {appt.patient?.age != null && appt.patient?.gender ? " • " : ""}
                          {appt.patient?.gender ? genderLabel(appt.patient.gender) : ""}
                        </span>
                      )}
                    </div>

                    {appt.reason && (
                      <p className="text-xs text-foreground/80">
                        <span className="font-medium text-muted-foreground">{t("reason")}: </span>
                        {appt.reason}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-start gap-1.5 lg:items-end">
                  <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                    {paymentStatus === "paid" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200/70 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:border-emerald-800/50 dark:bg-emerald-950/40 dark:text-emerald-300">
                        <Check className="h-3.5 w-3.5" />
                        {t("paid")} ({formatCurrency(Number(appt.payment?.amount ?? 0))})
                      </span>
                    ) : paymentStatus === "refunded" ? (
                      <span className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200/70 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:border-rose-800/50 dark:bg-rose-950/40 dark:text-rose-300">
                        <Undo2 className="h-3.5 w-3.5" />
                        {t("refunded")}
                      </span>
                    ) : canPay ? (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isRowBusy}
                        onClick={() => openPayment(appt)}
                        className="h-8 gap-1.5 rounded-xl border-amber-400/70 text-xs text-amber-700 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-950/40"
                      >
                        <CreditCard className="h-3.5 w-3.5" />
                        {t("recordPayment")}
                      </Button>
                    ) : null}

                    {appt.status === "pending" && (
                      <>
                        <Button size="sm" disabled={isRowBusy} onClick={() => handleStatusChange(appt.id, "in_progress")} className="h-8 gap-1.5 rounded-xl bg-sky-600 text-xs text-white hover:bg-sky-700">
                          {isRowBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                          {t("actions.startVisit")}
                        </Button>
                        <Button size="sm" variant="outline" disabled={isRowBusy} onClick={() => handleStatusChange(appt.id, "no_show")} className="h-8 gap-1.5 rounded-xl border-rose-300 text-xs text-rose-600 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-400">
                          <UserX className="h-3.5 w-3.5" />
                          {t("actions.noShow")}
                        </Button>
                      </>
                    )}

                    {appt.status === "in_progress" && (
                      <Button size="sm" disabled={isRowBusy} onClick={() => handleStatusChange(appt.id, "completed")} className="h-8 gap-1.5 rounded-xl bg-emerald-600 text-xs text-white hover:bg-emerald-700">
                        {isRowBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                        {t("actions.completeVisit")}
                      </Button>
                    )}

                    <Link
                      href={`/dashboard/doctor/patients/${appt.patient_id}?appointmentId=${appt.id}`}
                      className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-teal-600/10 px-3 text-xs font-semibold text-teal-700 transition-colors hover:bg-teal-600/20 dark:text-teal-300"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      {t("actions.openRecord")}
                    </Link>
                  </div>

                  {rowError && (
                    <p role="alert" className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {rowError}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ListPagination
        page={page}
        pageCount={pageCount}
        disabled={isNavigating}
        onPage={(p) => navigate({ ...query, page: p })}
        labels={{ aria: t("pagination.label"), previous: t("pagination.previous"), next: t("pagination.next"), pageOf: t("pagination.pageOf", { page, count: pageCount }) }}
      />

      {paying && (
        <PaymentDialog
          key={paying.id}
          title={t("paymentModal.title")}
          description={t("paymentModal.desc")}
          amountLabel={`${t("paymentModal.amountLabel")} (${t("currency")})`}
          cancelLabel={t("paymentModal.cancel")}
          confirmLabel={t("paymentModal.confirm")}
          initialAmount={String(paying.payment?.amount ?? defaultFee)}
          error={payError}
          busy={payBusy}
          onConfirm={confirmPayment}
          onCancel={closePayment}
          onAmountChange={() => payError && setPayError(null)}
        />
      )}
    </motion.div>
  );
}
