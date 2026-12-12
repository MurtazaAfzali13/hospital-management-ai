"use client";

import React, { useEffect, useRef, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { Link, usePathname, useRouter } from "@/i18n/routing";
import { Search, Users, Phone, CalendarDays, FileText, User, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatClinicDate } from "@/lib/doctor/clinic-time";
import { normalizeSearch, type DoctorPatientListItem } from "@/lib/doctor/patients-data";

export type { DoctorPatientListItem };

interface DoctorPatientsClientProps {
  items: DoctorPatientListItem[];
  total: number;
  page: number;
  pageCount: number;
  /** the (already normalised) search currently applied by the server */
  query: string;
  /** typing delay before the server-side search runs (tests lower it) */
  debounceMs?: number;
}

const SEARCH_DEBOUNCE_MS = 350;

export function DoctorPatientsClient({ items, total, page, pageCount, query, debounceMs = SEARCH_DEBOUNCE_MS }: DoctorPatientsClientProps) {
  const t = useTranslations("DoctorDashboard.patients");
  const locale = useLocale();
  const isRtl = locale === "fa";
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [input, setInput] = useState(query);
  const applied = useRef(query);          // the search the URL already reflects

  const go = (q: string, nextPage: number) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (nextPage > 1) sp.set("page", String(nextPage));
    const qs = sp.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };

  // browser back/forward changes the URL -> keep the input in sync
  useEffect(() => { setInput(query); applied.current = query; }, [query]);

  // typing: debounced, server-side search (page 1 again)
  useEffect(() => {
    const normalized = normalizeSearch(input);
    if (normalized === applied.current) return;
    const id = setTimeout(() => { applied.current = normalized; go(normalized, 1); }, debounceMs);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input]);

  const formatDate = (iso: string) => formatClinicDate(iso, locale, { year: "numeric", month: "short", day: "numeric" });

  const genderLabel = (gender: string | null) => {
    if (!gender) return "—";
    if (gender === "male") return t("gender.male");
    if (gender === "female") return t("gender.female");
    return t("gender.other");
  };

  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
            className="w-full rounded-xl border border-border/70 bg-card py-2 ps-9 pe-9 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
          />
          {isPending && <Loader2 className="absolute top-1/2 end-3 h-4 w-4 -translate-y-1/2 animate-spin text-teal-600" aria-hidden />}
        </div>
      </div>

      <div className="inline-flex items-center gap-2 rounded-xl border border-border/70 bg-card px-3.5 py-2 text-xs font-medium text-muted-foreground shadow-xs">
        <Users className="h-4 w-4 text-teal-600 dark:text-teal-400" />
        {t("totalCount", { count: total })}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-card py-16 text-center">
          <Users className="mb-3 h-10 w-10 text-teal-600/40" />
          <p className="text-sm font-medium text-foreground">{query ? t("noResults") : t("empty")}</p>
          {!query && <p className="mt-1 text-xs text-muted-foreground">{t("emptyHint")}</p>}
        </div>
      ) : (
        <div className={cn("grid grid-cols-1 gap-4 transition-opacity md:grid-cols-2 xl:grid-cols-3", isPending && "opacity-60")} aria-busy={isPending}>
          {items.map((patient, index) => {
            const displayName = !isRtl && patient.full_name_en ? patient.full_name_en : patient.full_name;
            const initials = displayName.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();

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
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={patient.avatar_url} alt={displayName} className="h-12 w-12 rounded-full object-cover ring-2 ring-teal-500/20" />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-600/15 text-sm font-bold text-teal-700 dark:text-teal-300">
                      {initials || <User className="h-5 w-5" />}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-base font-bold text-foreground">{displayName}</h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {patient.age != null ? `${patient.age} ${t("years")}` : "—"}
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
                    {t("lastVisit")}: {patient.lastVisit ? formatDate(patient.lastVisit) : "—"}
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

      {pageCount > 1 && (
        <nav className="flex items-center justify-center gap-3" aria-label={t("pagination.label")}>
          <button
            type="button"
            disabled={page <= 1 || isPending}
            onClick={() => go(query, page - 1)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border/70 bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            <PrevIcon className="h-4 w-4" />
            {t("pagination.previous")}
          </button>
          <span className="text-xs font-medium text-muted-foreground">{t("pagination.pageOf", { page, count: pageCount })}</span>
          <button
            type="button"
            disabled={page >= pageCount || isPending}
            onClick={() => go(query, page + 1)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border/70 bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("pagination.next")}
            <NextIcon className="h-4 w-4" />
          </button>
        </nav>
      )}
    </motion.div>
  );
}
