"use client";

import React, { useEffect } from "react";
import { useTranslations } from "next-intl";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Shown when a doctor page throws (failed query, transient lookup error) — instead of a silent empty screen. */
export default function DoctorDashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("DoctorDashboard.error");

  useEffect(() => {
    console.warn("doctor dashboard error:", error.digest ?? error.message);
  }, [error]);

  return (
    <div
      role="alert"
      className="mx-auto mt-10 flex max-w-md flex-col items-center gap-3 rounded-2xl border border-border/70 bg-card p-8 text-center shadow-xs"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
        <TriangleAlert className="h-5 w-5" />
      </span>
      <h2 className="text-base font-semibold text-foreground">{t("title")}</h2>
      <p className="text-sm text-muted-foreground">{t("description")}</p>
      <Button onClick={reset} className="mt-1 rounded-xl bg-teal-600 text-white hover:bg-teal-700">
        {t("retry")}
      </Button>
    </div>
  );
}
