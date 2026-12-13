"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { Users, CalendarCheck2, Wallet, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DoctorAnalyticsData } from "./types";

interface DoctorKpiCardsProps {
  kpis: DoctorAnalyticsData["kpis"];
}

const cardVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.35, ease: "easeOut" as const },
  }),
};

export function DoctorKpiCards({ kpis }: DoctorKpiCardsProps) {
  const t = useTranslations("DoctorDashboard.overview");
  const locale = useLocale();

  const formatCurrency = (amount: number) =>
    `${new Intl.NumberFormat(locale === "fa" ? "fa-AF" : "en-US").format(
      amount
    )} ${t("currency")}`;

  const cards = [
    {
      title: t("kpi.totalAppointments"),
      value: kpis.total_appointments,
      sub: t("kpi.inSelectedPeriod"),
      icon: Users,
      cardClass:
        "bg-sky-50/90 border-sky-200/70 dark:bg-sky-950/30 dark:border-sky-800/50",
      iconWrap: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
    },
    {
      title: t("kpi.completedPatients"),
      value: kpis.completed_appointments,
      sub: t("kpi.visitedAndDischarged"),
      icon: CalendarCheck2,
      cardClass:
        "bg-emerald-50/90 border-emerald-200/70 dark:bg-emerald-950/30 dark:border-emerald-800/50",
      iconWrap: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
    },
    {
      title: t("kpi.revenue"),
      value: formatCurrency(Number(kpis.total_revenue) || 0),
      sub: `${t("kpi.unpaid")}: ${formatCurrency(
        Number(kpis.unpaid_amount) || 0
      )}`,
      icon: Wallet,
      cardClass:
        "bg-teal-50/90 border-teal-200/70 dark:bg-teal-950/30 dark:border-teal-800/50",
      iconWrap: "bg-teal-500/15 text-teal-600 dark:text-teal-400",
    },
    {
      title: t("kpi.pendingQueue"),
      value:
        (Number(kpis.pending_appointments) || 0) +
        (Number(kpis.in_progress_appointments) || 0),
      sub: `${kpis.in_progress_appointments} ${t("status.in_progress")}`,
      icon: Clock,
      cardClass:
        "bg-amber-50/90 border-amber-200/70 dark:bg-amber-950/30 dark:border-amber-800/50",
      iconWrap: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card, i) => {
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
  );
}