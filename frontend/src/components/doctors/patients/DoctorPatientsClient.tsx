"use client";

import React, { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { Link } from "@/i18n/routing";
import {
  Search,
  Users,
  Phone,
  CalendarDays,
  FileText,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface DoctorPatientListItem {
  id: string;
  full_name: string;
  full_name_en: string | null;
  phone: string | null;
  age: number | null;
  gender: string | null;
  avatar_url: string | null;
  totalVisits: number;
  lastVisit: string;
}

interface DoctorPatientsClientProps {
  patients: DoctorPatientListItem[];
}

export function DoctorPatientsClient({ patients }: DoctorPatientsClientProps) {
  const t = useTranslations("DoctorDashboard.patients");
  const locale = useLocale();
  const isRtl = locale === "fa";
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter((p) => {
      const name = (p.full_name ?? "").toLowerCase();
      const nameEn = (p.full_name_en ?? "").toLowerCase();
      const phone = (p.phone ?? "").toLowerCase();
      return name.includes(q) || nameEn.includes(q) || phone.includes(q);
    });
  }, [patients, searchQuery]);

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat(locale === "fa" ? "fa-AF" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(iso));

  const genderLabel = (gender: string | null) => {
    if (!gender) return "—";
    if (gender === "male") return t("gender.male");
    if (gender === "female") return t("gender.female");
    return t("gender.other");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {t("title")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>

        <div className="relative w-full sm:w-80">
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

      <div className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-card px-3.5 py-2 text-xs font-medium text-muted-foreground shadow-xs">
        <Users className="h-4 w-4 text-teal-600 dark:text-teal-400" />
        {t("totalCount", { count: filtered.length })}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-card py-16 text-center">
          <Users className="mb-3 h-10 w-10 text-teal-600/40" />
          <p className="text-sm font-medium text-foreground">{t("empty")}</p>
          <p className="mt-1 text-xs text-muted-foreground">{t("emptyHint")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((patient, index) => {
            const displayName =
              !isRtl && patient.full_name_en
                ? patient.full_name_en
                : patient.full_name;
            const initials = displayName
              .split(" ")
              .slice(0, 2)
              .map((w) => w[0])
              .join("")
              .toUpperCase();

            return (
              <motion.div
                key={patient.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.04, 0.28), duration: 0.3 }}
                className={cn(
                  "flex flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-xs transition-transform hover:-translate-y-0.5",
                  "dark:bg-card/80 dark:backdrop-blur-sm"
                )}
              >
                <div className="flex items-start gap-3">
                  {patient.avatar_url ? (
                    <img
                      src={patient.avatar_url}
                      alt={displayName}
                      className="h-12 w-12 rounded-full object-cover ring-2 ring-teal-500/20"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-600/15 text-sm font-bold text-teal-700 dark:text-teal-300">
                      {initials || <User className="h-5 w-5" />}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-base font-bold text-foreground">
                      {displayName}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {patient.age != null
                        ? `${patient.age} ${t("years")}`
                        : "—"}
                      {" • "}
                      {genderLabel(patient.gender)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-xs text-muted-foreground">
                  {patient.phone && (
                    <p className="inline-flex items-center gap-1.5" dir="ltr">
                      <Phone className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                      {patient.phone}
                    </p>
                  )}
                  <p className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                    {t("lastVisit")}: {formatDate(patient.lastVisit)}
                  </p>
                  <p className="font-medium text-foreground">
                    {t("totalVisits")}: {patient.totalVisits}
                  </p>
                </div>

                <Link
                  href={`/dashboard/doctor/patients/${patient.id}`}
                  className="mt-5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-teal-600 text-sm font-medium text-white transition-colors hover:bg-teal-700"
                >
                  <FileText className="h-4 w-4" />
                  {t("openFile")}
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
