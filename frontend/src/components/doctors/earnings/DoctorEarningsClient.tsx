"use client";

import React, { useEffect, useMemo, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { usePathname, useRouter } from "@/i18n/routing";
import { useAuth } from "@/components/layout/AuthContext";
import { createClient } from "@/lib/supabase/client";
import { recordAppointmentPayment } from "@/actions/doctor-appointments";
import { Wallet, CircleDollarSign, Clock3, Check, Loader2, Phone, Search, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { formatClinicDate } from "@/lib/doctor/clinic-time";
import { runAction } from "@/lib/doctor/forms/core";
import { EARNING_FILTERS, earningsSearchParams, type DoctorEarningRow, type EarningFilter, type EarningsQuery, type EarningsSummary } from "@/lib/doctor/earnings-list"
import { useRealtimeRefresh } from "@/components/doctors/common/useRealtimeRefresh";
import { useDebouncedSearch } from "@/components/doctors/common/useDebouncedSearch";
import { ListPagination } from "@/components/doctors/common/ListPagination";

export type { DoctorEarningRow };

interface DoctorEarningsClientProps {
  items: DoctorEarningRow[];
  total: number;
  page: number;
  pageCount: number;
  query: EarningsQuery;
  /** KPIs for the WHOLE history, computed by the database (not from the visible page) */
  summary: EarningsSummary;
  defaultFee: number;
}

export function DoctorEarningsClient({ items, total, page, pageCount, query, summary, defaultFee }: DoctorEarningsClientProps) {
  const t = useTranslations("DoctorDashboard.earnings");
  const locale = useLocale();
  const isRtl = locale === "fa";
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();
  const supabase = useMemo(() => createClient(), []);
  const [isNavigating, startNavigation] = useTransition();
  const [, startAction] = useTransition();

  const [overrides, setOverrides] = useState<Record<string, Partial<DoctorEarningRow>>>({});
  useEffect(() => { setOverrides({}); }, [items, summary]);       // fresh server data replaces the optimistic overlay
  const rows = useMemo(() => items.map((r) => (overrides[r.appointmentId] ? { ...r, ...overrides[r.appointmentId] } : r)), [items, overrides]);

  const [busyIds, setBusyIds] = useState<ReadonlySet<string>>(new Set());
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});

  const navigate = (next: EarningsQuery) => {
    const qs = earningsSearchParams(next).toString();
    startNavigation(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };
  const { input, setInput } = useDebouncedSearch(query.q, (q) => navigate({ ...query, q, page: 1 }));

  const doctorId = user?.id ?? "";
  useRealtimeRefresh({
    supabase,
    channelName: `doctor-earnings:${doctorId}`,
    enabled: Boolean(doctorId),
    subscriptions: [
      { table: "payments", filter: `doctor_id=eq.${doctorId}` },
      { table: "appointments", filter: `doctor_id=eq.${doctorId}` },     // a visit becoming "completed" creates an unpaid row
    ],
    refresh: () => router.refresh(),
  });

  const setBusy = (id: string, on: boolean) =>
    setBusyIds((prev) => { const n = new Set(prev); if (on) n.add(id); else n.delete(id); return n; });

  const handleMarkPaid = (row: DoctorEarningRow) => {
    if (busyIds.has(row.appointmentId)) return;
    setBusy(row.appointmentId, true);
    setRowErrors((prev) => { const { [row.appointmentId]: _drop, ...rest } = prev; return rest; });
    startAction(async () => {
      try {
        const outcome = await runAction(() => recordAppointmentPayment(row.appointmentId, row.amount || defaultFee));
        if (!outcome.ok) {
          // the outcome is unknown (the server may have saved), so re-read the truth; never while offline
          setRowErrors((prev) => ({ ...prev, [row.appointmentId]: t("errors.network") }));
          if (navigator.onLine) router.refresh();
          return;
        }
        const res = outcome.value;
        if (res.success) {
          setOverrides((prev) => ({ ...prev, [row.appointmentId]: { status: "paid", amount: res.amount, paidAt: res.paidAt, paymentId: res.paymentId } }));
        } else {
          setRowErrors((prev) => ({ ...prev, [row.appointmentId]: t(`errors.${res.errorKey}`) }));
        }
      } finally { setBusy(row.appointmentId, false); }
    });
  };

  const formatCurrency = (amount: number) => `${new Intl.NumberFormat(locale === "fa" ? "fa-AF" : "en-US").format(amount)} ${t("currency")}`;
  const filterLabels: Record<EarningFilter, string> = { all: t("filters.all"), paid: t("filters.paid"), unpaid: t("filters.unpaid") };

  const kpiCards = [
    { title: t("kpi.totalPaid"), value: formatCurrency(summary.totalPaid), icon: CircleDollarSign, className: "bg-emerald-50/90 border-emerald-200/70 dark:bg-emerald-950/30 dark:border-emerald-800/50", iconClass: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" },
    { title: t("kpi.unpaid"), value: formatCurrency(summary.unpaid), icon: Clock3, className: "bg-amber-50/90 border-amber-200/70 dark:bg-amber-950/30 dark:border-amber-800/50", iconClass: "bg-amber-500/15 text-amber-600 dark:text-amber-400" },
    { title: t("kpi.today"), value: formatCurrency(summary.today), icon: Wallet, className: "bg-sky-50/90 border-sky-200/70 dark:bg-sky-950/30 dark:border-sky-800/50", iconClass: "bg-sky-500/15 text-sky-600 dark:text-sky-400" },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">{t("title")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {kpiCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div key={card.title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
              className={cn("flex items-center gap-4 rounded-2xl border p-5 shadow-xs transition-transform hover:-translate-y-0.5", card.className)}>
              <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-xl", card.iconClass)}><Icon className="h-6 w-6" /></div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">{card.title}</p>
                <p className="mt-1 truncate text-xl font-bold text-foreground">{card.value}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-xs md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {EARNING_FILTERS.map((key) => (
            <button key={key} type="button" aria-pressed={query.status === key} onClick={() => navigate({ ...query, status: key, page: 1 })}
              className={cn("rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors", query.status === key ? "bg-teal-600 text-white shadow-xs" : "bg-muted/60 text-muted-foreground hover:text-foreground")}>
              {filterLabels[key]}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input type="search" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t("searchPlaceholder")} aria-label={t("searchPlaceholder")}
            className="w-full rounded-xl border border-border/70 bg-background py-2 ps-9 pe-9 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20" />
          {isNavigating && <Loader2 className="absolute top-1/2 end-3 h-4 w-4 -translate-y-1/2 animate-spin text-teal-600" aria-hidden />}
        </div>
      </div>

      <p className="text-xs font-medium text-muted-foreground">{t("totalCount", { count: total })}</p>

      <div className={cn("overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs transition-opacity", isNavigating && "opacity-60")} aria-busy={isNavigating}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-start text-sm">
            <thead>
              <tr className="border-b border-border/60 bg-muted/30 text-xs text-muted-foreground">
                {(["patient", "date", "amount", "status", "actions"] as const).map((c) => (
                  <th key={c} className="px-4 py-3 text-start font-medium">{t(`table.${c}`)}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {rows.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-12 text-center text-sm text-muted-foreground">{t("empty")}</td></tr>
              ) : (
                rows.map((row) => {
                  const name = !isRtl && row.patientNameEn ? row.patientNameEn : row.patientName;
                  const isBusy = busyIds.has(row.appointmentId);
                  const rowError = rowErrors[row.appointmentId] ?? null;
                  return (
                    <tr key={row.key} className="hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{name}</p>
                        {row.patientPhone && (
                          <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-muted-foreground" dir="ltr">
                            <Phone className="h-3 w-3 text-teal-600" />
                            {row.patientPhone}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {formatClinicDate(row.appointmentTime, locale, { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-foreground">{formatCurrency(row.amount)}</td>
                      <td className="px-4 py-3">
                        <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          row.status === "paid" && "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
                          row.status === "unpaid" && "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
                          row.status === "refunded" && "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300")}>
                          {t(`status.${row.status}`)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {row.status === "paid" ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                            <Check className="h-3.5 w-3.5" />
                            {t("paidBadge")}
                          </span>
                        ) : row.status === "unpaid" ? (
                          <div className="flex flex-col items-start gap-1">
                            <Button size="sm" disabled={isBusy} onClick={() => handleMarkPaid(row)} className="h-8 gap-1.5 rounded-xl bg-teal-600 text-xs text-white hover:bg-teal-700">
                              {isBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wallet className="h-3.5 w-3.5" />}
                              {t("markPaid")}
                            </Button>
                            {rowError && (
                              <p role="alert" className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                <AlertCircle className="h-3 w-3 shrink-0" />
                                {rowError}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ListPagination
        page={page}
        pageCount={pageCount}
        disabled={isNavigating}
        onPage={(p) => navigate({ ...query, page: p })}
        labels={{ aria: t("pagination.label"), previous: t("pagination.previous"), next: t("pagination.next"), pageOf: t("pagination.pageOf", { page, count: pageCount }) }}
      />
    </motion.div>
  );
}
