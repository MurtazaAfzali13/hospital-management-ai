"use client";

import React, { useMemo, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { recordAppointmentPayment } from "@/actions/doctor-appointments";
import {
  Wallet,
  CircleDollarSign,
  Clock3,
  Check,
  Loader2,
  Phone,
  Search,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface DoctorEarningRow {
  key: string;
  paymentId: string | null;
  appointmentId: string;
  amount: number;
  status: "paid" | "unpaid" | "refunded";
  paidAt: string | null;
  appointmentTime: string;
  patientName: string;
  patientNameEn: string | null;
  patientPhone: string | null;
}

interface DoctorEarningsClientProps {
  initialRows: DoctorEarningRow[];
  defaultFee: number;
}

type StatusFilter = "all" | "paid" | "unpaid";

export function DoctorEarningsClient({
  initialRows,
  defaultFee,
}: DoctorEarningsClientProps) {
  const t = useTranslations("DoctorDashboard.earnings");
  const locale = useLocale();
  const isRtl = locale === "fa";
  const [rows, setRows] = useState(initialRows);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rowError, setRowError] = useState<{
    appointmentId: string;
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const formatCurrency = (amount: number) =>
    `${new Intl.NumberFormat(locale === "fa" ? "fa-AF" : "en-US").format(
      amount
    )} ${t("currency")}`;

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat(locale === "fa" ? "fa-AF" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));

  const kpis = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    const endOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      23,
      59,
      59,
      999
    );

    let totalPaid = 0;
    let unpaid = 0;
    let todayEarnings = 0;

    for (const row of rows) {
      if (row.status === "paid") {
        totalPaid += row.amount;
        const paidAt = row.paidAt ? new Date(row.paidAt) : null;
        if (paidAt && paidAt >= startOfToday && paidAt <= endOfToday) {
          todayEarnings += row.amount;
        }
      } else if (row.status === "unpaid") {
        unpaid += row.amount;
      }
    }

    return { totalPaid, unpaid, todayEarnings };
  }, [rows]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((row) => {
      if (filter === "paid" && row.status !== "paid") return false;
      if (filter === "unpaid" && row.status !== "unpaid") return false;
      if (!q) return true;
      const name = row.patientName.toLowerCase();
      const nameEn = (row.patientNameEn ?? "").toLowerCase();
      const phone = (row.patientPhone ?? "").toLowerCase();
      return name.includes(q) || nameEn.includes(q) || phone.includes(q);
    });
  }, [rows, filter, searchQuery]);

  const handleMarkPaid = (row: DoctorEarningRow) => {
    setBusyId(row.appointmentId);
    setRowError((prev) =>
      prev?.appointmentId === row.appointmentId ? null : prev
    );

    startTransition(async () => {
      try {
        const res = await recordAppointmentPayment(
          row.appointmentId,
          row.amount || defaultFee
        );

        if (res.success) {
          setRows((prev) =>
            prev.map((item) =>
              item.appointmentId === row.appointmentId
                ? {
                    ...item,
                    status: "paid",
                    amount: res.amount,
                    paidAt: res.paidAt,
                    paymentId: res.paymentId,
                  }
                : item
            )
          );
          setRowError(null);
        } else {
          setRowError({
            appointmentId: row.appointmentId,
            message: t(`errors.${res.errorKey}`),
          });
        }
      } finally {
        setBusyId(null);
      }
    });
  };

  const filters: { key: StatusFilter; label: string }[] = [
    { key: "all", label: t("filters.all") },
    { key: "paid", label: t("filters.paid") },
    { key: "unpaid", label: t("filters.unpaid") },
  ];

  const kpiCards = [
    {
      title: t("kpi.totalPaid"),
      value: formatCurrency(kpis.totalPaid),
      icon: CircleDollarSign,
      className:
        "bg-emerald-50/90 border-emerald-200/70 dark:bg-emerald-950/30 dark:border-emerald-800/50",
      iconClass: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
    },
    {
      title: t("kpi.unpaid"),
      value: formatCurrency(kpis.unpaid),
      icon: Clock3,
      className:
        "bg-amber-50/90 border-amber-200/70 dark:bg-amber-950/30 dark:border-amber-800/50",
      iconClass: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    },
    {
      title: t("kpi.today"),
      value: formatCurrency(kpis.todayEarnings),
      icon: Wallet,
      className:
        "bg-sky-50/90 border-sky-200/70 dark:bg-sky-950/30 dark:border-sky-800/50",
      iconClass: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {t("title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {kpiCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className={cn(
                "flex items-center gap-4 rounded-2xl border p-5 shadow-xs transition-transform hover:-translate-y-0.5",
                card.className
              )}
            >
              <div
                className={cn(
                  "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
                  card.iconClass
                )}
              >
                <Icon className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">
                  {card.title}
                </p>
                <p className="mt-1 truncate text-xl font-bold text-foreground">
                  {card.value}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-xs md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {filters.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={cn(
                "relative rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors",
                filter === tab.key
                  ? "text-white"
                  : "bg-muted/60 text-muted-foreground hover:text-foreground"
              )}
            >
              {filter === tab.key && (
                <motion.span
                  layoutId="earnings-filter-pill"
                  className="absolute inset-0 rounded-xl bg-teal-600 shadow-xs"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="w-full rounded-xl border border-border/70 bg-background py-2 ps-9 pe-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-start text-sm">
            <thead>
              <tr className="border-b border-border/60 bg-muted/30 text-xs text-muted-foreground">
                <th className="px-4 py-3 text-start font-medium">
                  {t("table.patient")}
                </th>
                <th className="px-4 py-3 text-start font-medium">
                  {t("table.date")}
                </th>
                <th className="px-4 py-3 text-start font-medium">
                  {t("table.amount")}
                </th>
                <th className="px-4 py-3 text-start font-medium">
                  {t("table.status")}
                </th>
                <th className="px-4 py-3 text-start font-medium">
                  {t("table.actions")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-12 text-center text-sm text-muted-foreground"
                  >
                    {t("empty")}
                  </td>
                </tr>
              ) : (
                filtered.map((row, index) => {
                  const name =
                    !isRtl && row.patientNameEn
                      ? row.patientNameEn
                      : row.patientName;
                  const isBusy = isPending && busyId === row.appointmentId;
                  const currentRowError =
                    rowError?.appointmentId === row.appointmentId
                      ? rowError.message
                      : null;

                  return (
                    <motion.tr
                      key={row.key}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: Math.min(index * 0.02, 0.2) }}
                      className="hover:bg-muted/30"
                    >
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{name}</p>
                        {row.patientPhone && (
                          <p
                            className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-muted-foreground"
                            dir="ltr"
                          >
                            <Phone className="h-3 w-3 text-teal-600" />
                            {row.patientPhone}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {formatDate(row.appointmentTime)}
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-foreground">
                        {formatCurrency(row.amount)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                            row.status === "paid" &&
                              "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
                            row.status === "unpaid" &&
                              "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
                            row.status === "refunded" &&
                              "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                          )}
                        >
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
                            <Button
                              size="sm"
                              disabled={isBusy}
                              onClick={() => handleMarkPaid(row)}
                              className="h-8 gap-1.5 rounded-xl bg-teal-600 text-xs text-white hover:bg-teal-700"
                            >
                              {isBusy ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Wallet className="h-3.5 w-3.5" />
                              )}
                              {t("markPaid")}
                            </Button>
                            {currentRowError && (
                              <p
                                role="alert"
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 dark:text-rose-400"
                              >
                                <AlertCircle className="h-3 w-3 shrink-0" />
                                {currentRowError}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}