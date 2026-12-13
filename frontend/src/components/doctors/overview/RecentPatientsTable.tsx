"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { DashboardAppointmentItem } from "./types";

interface RecentPatientsTableProps {
  appointments: DashboardAppointmentItem[];
}

export function RecentPatientsTable({
  appointments,
}: RecentPatientsTableProps) {
  const t = useTranslations("DoctorDashboard.overview");
  const locale = useLocale();
  const isRtl = locale === "fa";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs"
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
            {appointments.length === 0 ? (
              <tr>
                <td
                  colSpan={3}
                  className="py-8 text-center text-muted-foreground"
                >
                  {t("recentPatients.empty")}
                </td>
              </tr>
            ) : (
              appointments.map((item) => {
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
  );
}