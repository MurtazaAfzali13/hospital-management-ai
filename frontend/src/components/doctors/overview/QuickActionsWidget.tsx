"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { motion } from "framer-motion";
import { Stethoscope, FileText, CreditCard, Settings } from "lucide-react";

export function QuickActionsWidget() {
  const t = useTranslations("DoctorDashboard.overview.quickActions");

  const actions = [
    {
      href: "/dashboard/doctor/appointments",
      label: t("manageQueue"),
      icon: Stethoscope,
      wrapClass:
        "bg-sky-50 text-sky-800 hover:bg-sky-100 dark:bg-sky-950/40 dark:text-sky-200 dark:hover:bg-sky-950/70",
      iconClass: "bg-sky-500 text-white",
    },
    {
      href: "/dashboard/doctor/patients",
      label: t("patientRecords"),
      icon: FileText,
      wrapClass:
        "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-200 dark:hover:bg-emerald-950/70",
      iconClass: "bg-emerald-500 text-white",
    },
    {
      href: "/dashboard/doctor/earnings",
      label: t("payments"),
      icon: CreditCard,
      wrapClass:
        "bg-amber-50 text-amber-800 hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-200 dark:hover:bg-amber-950/70",
      iconClass: "bg-amber-500 text-white",
    },
    {
      href: "/dashboard/doctor/settings",
      label: t("profileSettings"),
      icon: Settings,
      wrapClass:
        "bg-violet-50 text-violet-800 hover:bg-violet-100 dark:bg-violet-950/40 dark:text-violet-200 dark:hover:bg-violet-950/70",
      iconClass: "bg-violet-500 text-white",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.35 }}
      className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs"
    >
      <h2 className="mb-4 text-base font-semibold text-foreground">
        {t("title")}
      </h2>
      <div className="space-y-2.5">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href}
              href={action.href}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-xs font-semibold transition-colors ${action.wrapClass}`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${action.iconClass}`}
              >
                <Icon className="h-4 w-4" />
              </span>
              {action.label}
            </Link>
          );
        })}
      </div>
    </motion.div>
  );
}