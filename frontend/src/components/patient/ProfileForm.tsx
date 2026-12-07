"use client";

import { useState, useTransition } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import {
  Lock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  UserCheck,
} from "lucide-react";
import {
  updatePatientProfile,
  type UpdateProfileState,
} from "@/actions/profile";
import { useAuth } from "@/components/layout/AuthContext";

export interface PatientProfileData {
  full_name: string;
  full_name_en: string | null;
  phone: string | null;
  tazkira_number: string | null;
  age: number | null;
  gender: string | null;
  address: string | null;
}

interface ProfileFormProps {
  email: string;
  initialData: PatientProfileData;
}

export function ProfileForm({ email, initialData }: ProfileFormProps) {
  const t = useTranslations("patientProfile");
  const tWorkspace = useTranslations("patientWorkspace");
  const locale = useLocale();
  const router = useRouter();
  const { refreshAuth } = useAuth();

  const [isPending, startTransition] = useTransition();
  const [state, setState] = useState<UpdateProfileState | null>(null);
  const [displayName, setDisplayName] = useState(
    locale === "en" && initialData.full_name_en
      ? initialData.full_name_en
      : initialData.full_name
  );

  const isProfileIncomplete =
    !initialData.phone?.trim() || !initialData.tazkira_number?.trim();

  const initials =
    displayName
      .trim()
      .split(" ")
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "P";

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const result = await updatePatientProfile(locale, formData);
      setState(result);

      if (result.success) {
        const nextName =
          locale === "en" && formData.get("full_name_en")?.toString().trim()
            ? formData.get("full_name_en")!.toString().trim()
            : formData.get("full_name")!.toString().trim();
        setDisplayName(nextName);

        // همگام‌سازی فوری وضعیت پروفایل در AuthContext مرکزی (Navbar و کل سایت)
        await refreshAuth();

        router.push(`/${locale}/dashboard/patient`);
        router.refresh();
      }
    });
  };

  return (
    <div className="space-y-4">
      {/* Warning banner if phone or tazkira is missing */}
      {isProfileIncomplete && !state?.success && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-800">
          <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
          <p>{t("incompleteWarning")}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left/Start Card: Avatar & Role Summary */}
        <div className="lg:col-span-4">
          <div className="flex flex-col items-center justify-center rounded-3xl border border-teal-100/60 bg-white p-8 text-center shadow-sm">
            <div className="relative mb-4">
              <div className="flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-teal-100 to-emerald-50 text-3xl font-bold text-teal-800 ring-4 ring-teal-50">
                {initials}
              </div>
              <div className="absolute bottom-1 end-1 flex h-8 w-8 items-center justify-center rounded-full bg-teal-600 text-white shadow-md ring-2 ring-white">
                <UserCheck className="h-4 w-4" />
              </div>
            </div>

            <h2 className="text-lg font-bold text-slate-900">{displayName}</h2>
            <p className="mt-1 text-sm text-slate-500">
              {tWorkspace("patientRole")}
            </p>
            <p className="mt-2 text-xs text-slate-400">{email}</p>
          </div>
        </div>

        {/* Right/End Card: Edit Profile Form */}
        <div className="lg:col-span-8">
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-teal-100/60 bg-white p-6 sm:p-8 shadow-sm"
          >
            <h2 className="mb-6 text-lg font-bold text-slate-900">
              {t("editProfile")}
            </h2>

            {/* Success / Global Error Alerts */}
            {state?.success && (
              <div className="mb-5 flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{t("successMessage")}</span>
              </div>
            )}

            {state?.errorKey && (
              <div className="mb-5 flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                <span>{t(`errors.${state.errorKey}`)}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {/* Full Name (Persian/Primary) */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-500">
                  {t("fullName")} *
                </label>
                <input
                  type="text"
                  name="full_name"
                  defaultValue={initialData.full_name}
                  required
                  className="w-full rounded-xl border border-transparent bg-slate-100/80 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white"
                />
                {state?.fieldErrors?.full_name && (
                  <p className="mt-1 text-xs text-red-600">
                    {t(`errors.${state.fieldErrors.full_name}`)}
                  </p>
                )}
              </div>

              {/* Full Name (English) */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-500">
                  {t("fullNameEn")}
                </label>
                <input
                  type="text"
                  name="full_name_en"
                  defaultValue={initialData.full_name_en ?? ""}
                  dir="ltr"
                  className="w-full rounded-xl border border-transparent bg-slate-100/80 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white"
                />
              </div>

              {/* Email (Read-only) */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-500">
                  {t("email")}
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200/70 bg-slate-50 px-4 py-3 text-sm text-slate-500">
                  <Lock className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="truncate" dir="ltr">
                    {email}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  {t("emailHint")}
                </p>
              </div>

              {/* Phone */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-500">
                  {t("phone")} *
                </label>
                <input
                  type="tel"
                  name="phone"
                  defaultValue={initialData.phone ?? ""}
                  placeholder={t("phonePlaceholder")}
                  dir="ltr"
                  className="w-full rounded-xl border border-transparent bg-slate-100/80 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white"
                />
                {state?.fieldErrors?.phone && (
                  <p className="mt-1 text-xs text-red-600">
                    {t(`errors.${state.fieldErrors.phone}`)}
                  </p>
                )}
              </div>

              {/* Tazkira Number */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-500">
                  {t("tazkiraNumber")} *
                </label>
                <input
                  type="text"
                  name="tazkira_number"
                  defaultValue={initialData.tazkira_number ?? ""}
                  placeholder={t("tazkiraPlaceholder")}
                  dir="ltr"
                  className="w-full rounded-xl border border-transparent bg-slate-100/80 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white"
                />
              </div>

              {/* Age & Gender side by side */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-500">
                    {t("age")}
                  </label>
                  <input
                    type="number"
                    name="age"
                    min={0}
                    max={130}
                    defaultValue={initialData.age ?? ""}
                    className="w-full rounded-xl border border-transparent bg-slate-100/80 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white"
                  />
                  {state?.fieldErrors?.age && (
                    <p className="mt-1 text-xs text-red-600">
                      {t(`errors.${state.fieldErrors.age}`)}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-500">
                    {t("gender")}
                  </label>
                  <select
                    name="gender"
                    defaultValue={initialData.gender ?? ""}
                    className="w-full rounded-xl border border-transparent bg-slate-100/80 px-3 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white"
                  >
                    <option value="">{t("genderSelect")}</option>
                    <option value="male">{t("male")}</option>
                    <option value="female">{t("female")}</option>
                  </select>
                </div>
              </div>

              {/* Address (Full Width) */}
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-slate-500">
                  {t("address")}
                </label>
                <input
                  type="text"
                  name="address"
                  defaultValue={initialData.address ?? ""}
                  placeholder={t("addressPlaceholder")}
                  className="w-full rounded-xl border border-transparent bg-slate-100/80 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="mt-7">
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-teal-600 px-7 py-3 text-sm font-semibold text-white shadow-md shadow-teal-600/20 transition hover:bg-teal-700 disabled:opacity-60"
              >
                {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{isPending ? t("saving") : t("saveChanges")}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}