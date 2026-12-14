"use client";

import { useState, useTransition } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { registerAction } from "@/actions/auth";

export default function RegisterPage() {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData: FormData) => {
    setError(null);
    formData.append("locale", locale);
    startTransition(async () => {
      const result = await registerAction(formData);
      if (result?.error) {
        setError(result.error);
      }
    });
  };

  return (
    <form action={handleSubmit} className="space-y-3">
      {error && (
        <div className="rounded-xl border border-red-400/30 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-200">
          {error}
        </div>
      )}

      <div className="space-y-1">
        <label className="block text-xs font-medium text-emerald-100/80">
          {t("fullName")}
        </label>
        <input
          name="full_name"
          type="text"
          required
          placeholder={t("fullName")}
          className="w-full rounded-xl border border-white/15 bg-white/[0.08] px-3.5 py-2 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-emerald-300/70 focus:bg-white/[0.12] focus:ring-2 focus:ring-emerald-400/25"
        />
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-medium text-emerald-100/80">
          {t("phone")}
        </label>
        <input
          name="phone"
          type="tel"
          placeholder={t("phone")}
          className="w-full rounded-xl border border-white/15 bg-white/[0.08] px-3.5 py-2 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-emerald-300/70 focus:bg-white/[0.12] focus:ring-2 focus:ring-emerald-400/25"
        />
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-medium text-emerald-100/80">
          {t("email")}
        </label>
        <input
          name="email"
          type="email"
          required
          placeholder={t("email")}
          className="w-full rounded-xl border border-white/15 bg-white/[0.08] px-3.5 py-2 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-emerald-300/70 focus:bg-white/[0.12] focus:ring-2 focus:ring-emerald-400/25"
        />
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-medium text-emerald-100/80">
          {t("password")}
        </label>
        <input
          name="password"
          type="password"
          required
          minLength={6}
          placeholder={t("password")}
          className="w-full rounded-xl border border-white/15 bg-white/[0.08] px-3.5 py-2 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-emerald-300/70 focus:bg-white/[0.12] focus:ring-2 focus:ring-emerald-400/25"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="mt-1 w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#4b7c6b] to-[#3a6858] py-2.5 text-sm font-semibold text-white shadow-lg shadow-black/25 transition hover:from-[#568c79] hover:to-[#437765] disabled:opacity-60"
      >
        {isPending ? t("loading") : t("registerButton")}
      </button>

      <p className="pt-1 text-center text-xs text-emerald-100/65">
        {t("hasAccount")}{" "}
        <Link
          href="/login"
          className="font-semibold text-emerald-200 underline underline-offset-4 hover:text-white"
        >
          {t("goToLogin")}
        </Link>
      </p>
    </form>
  );
}