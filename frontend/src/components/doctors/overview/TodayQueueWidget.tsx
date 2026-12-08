"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { motion } from "framer-motion";
import { ArrowUpRight, CalendarCheck2 } from "lucide-react";
import type { DashboardAppointmentItem } from "./types";

interface TodayQueueWidgetProps {
  appointments: DashboardAppointmentItem[];
}

export function TodayQueueWidget({ appointments }: TodayQueueWidgetProps) {
  const t = useTranslations("DoctorDashboard.overview");
  const locale = useLocale();
  const isRtl = locale === "fa";

  const formatTime = (iso: string) =>
    new Intl.DateTimeFormat(locale === "fa" ? "fa-AF" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.25 }}
      className="flex flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-xs"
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

      <div className="max-h-64 flex-1 space-y-2.5 overflow-y-auto">
        {appointments.length === 0 ? (
          <div className="flex h-44 flex-col items-center justify-center text-center text-xs text-muted-foreground">
            <CalendarCheck2 className="mb-2 h-8 w-8 text-teal-600/40" />
            {t("upcoming.empty")}
          </div>
        ) : (
          appointments.map((appt, idx) => {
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
  );
}