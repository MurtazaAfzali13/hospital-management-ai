"use client";

import React, { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { useAuth } from "@/components/layout/AuthContext";
import { updateDoctorSettings } from "@/actions/doctor-settings";
import {
  Settings,
  Loader2,
  CheckCircle2,
  BadgeCheck,
  Stethoscope,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface DoctorSettingsData {
  email: string;
  fullName: string;
  fullNameEn: string | null;
  avatarUrl: string | null;
  consultationFee: number;
  specialty: string;
  specialtyEn: string;
  bio: string;
  bioEn: string;
  isActive: boolean;
}

interface DoctorSettingsClientProps {
  initial: DoctorSettingsData;
}

export function DoctorSettingsClient({ initial }: DoctorSettingsClientProps) {
  const t = useTranslations("DoctorDashboard.settings");
  const locale = useLocale();
  const isRtl = locale === "fa";
  const { refreshAuth } = useAuth();
  const [isPending, startTransition] = useTransition();

  const [consultationFee, setConsultationFee] = useState(
    String(initial.consultationFee)
  );
  const [specialty, setSpecialty] = useState(initial.specialty);
  const [specialtyEn, setSpecialtyEn] = useState(initial.specialtyEn);
  const [bio, setBio] = useState(initial.bio);
  const [bioEn, setBioEn] = useState(initial.bioEn);
  const [isActive, setIsActive] = useState(initial.isActive);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const displayName =
    !isRtl && initial.fullNameEn ? initial.fullNameEn : initial.fullName;
  const initials = displayName
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    startTransition(async () => {
      const res = await updateDoctorSettings({
        consultation_fee: Number(consultationFee),
        specialty,
        specialty_en: specialtyEn || null,
        bio: bio || null,
        bio_en: bioEn || null,
        is_active: isActive,
      });

      if (!res.success) {
        if (res.fieldErrors?.consultation_fee) {
          setError(t("errors.invalidFee"));
        } else if (res.fieldErrors?.specialty) {
          setError(t("errors.specialtyRequired"));
        } else if (res.errorKey === "unauthorized") {
          setError(t("errors.unauthorized"));
        } else {
          setError(t("errors.saveFailed"));
        }
        return;
      }

      await refreshAuth();
      setSuccess(true);
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mx-auto max-w-3xl space-y-6"
    >
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {t("title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>

      <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs sm:p-6">
        <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:text-start">
          {initial.avatarUrl ? (
            <img
              src={initial.avatarUrl}
              alt={displayName}
              className="h-16 w-16 rounded-full object-cover ring-2 ring-teal-500/25"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-600/15 text-lg font-bold text-teal-700 dark:text-teal-300">
              {initials || <Stethoscope className="h-7 w-7" />}
            </div>
          )}
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold text-foreground">
              {displayName}
            </h2>
            {initial.email && (
              <p className="mt-0.5 text-xs text-muted-foreground" dir="ltr">
                {initial.email}
              </p>
            )}
            <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-200">
              <BadgeCheck className="h-3.5 w-3.5" />
              {t("readOnlyProfile")}
            </span>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-border/70 bg-card p-5 shadow-xs sm:p-6"
      >
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
            <Settings className="h-4.5 w-4.5" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-foreground">
              {t("form.title")}
            </h2>
            <p className="text-xs text-muted-foreground">{t("form.subtitle")}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="consultation_fee">{t("form.fee")}</Label>
            <Input
              id="consultation_fee"
              type="number"
              min={0}
              step="1"
              value={consultationFee}
              onChange={(e) => setConsultationFee(e.target.value)}
              className="rounded-xl"
              required
            />
            <p className="text-[11px] text-muted-foreground">
              {t("form.feeHint")}
            </p>
          </div>

          <div className="space-y-1.5">
            <Label>{t("form.activeStatus")}</Label>
            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              onClick={() => setIsActive((v) => !v)}
              className={cn(
                "flex h-10 w-full items-center justify-between rounded-xl border px-3 text-sm font-medium transition-colors",
                isActive
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                  : "border-border/70 bg-muted/40 text-muted-foreground"
              )}
            >
              <span>{isActive ? t("form.active") : t("form.inactive")}</span>
              <span
                className={cn(
                  "relative h-6 w-11 rounded-full transition-colors",
                  isActive ? "bg-emerald-500" : "bg-muted-foreground/40"
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-transform duration-200",
                    isActive ? "translate-x-5 rtl:-translate-x-5" : "translate-x-0.5 rtl:-translate-x-0.5"
                  )}
                />
              </span>
            </button>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="specialty">{t("form.specialty")}</Label>
            <Input
              id="specialty"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              className="rounded-xl"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="specialty_en">{t("form.specialtyEn")}</Label>
            <Input
              id="specialty_en"
              value={specialtyEn}
              onChange={(e) => setSpecialtyEn(e.target.value)}
              className="rounded-xl"
              dir="ltr"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="bio">{t("form.bio")}</Label>
            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
              placeholder={t("form.bioPlaceholder")}
              className="w-full rounded-xl border border-border/70 bg-background px-3 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:bg-input/30"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="bio_en">{t("form.bioEn")}</Label>
            <textarea
              id="bio_en"
              value={bioEn}
              onChange={(e) => setBioEn(e.target.value)}
              rows={4}
              dir="ltr"
              placeholder={t("form.bioEnPlaceholder")}
              className="w-full rounded-xl border border-border/70 bg-background px-3 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:bg-input/30"
            />
          </div>
        </div>

        {error && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
            {error}
          </p>
        )}
        {success && (
          <p className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {t("form.success")}
          </p>
        )}

        <Button
          type="submit"
          disabled={isPending}
          className="h-10 w-full gap-1.5 rounded-xl bg-teal-600 text-white hover:bg-teal-700 sm:w-auto sm:px-8"
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Settings className="h-4 w-4" />
          )}
          {t("form.save")}
        </Button>
      </form>
    </motion.div>
  );
}
