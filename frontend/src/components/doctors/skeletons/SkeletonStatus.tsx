"use client";

import React from "react";
import { useTranslations } from "next-intl";

/** screen-reader text for the loading skeletons (they are server components without translations, so this tiny client piece reads it) */
export function SkeletonStatus() {
  const t = useTranslations("DoctorDashboard.loading");
  return <span className="sr-only">{t("label")}</span>;
}
