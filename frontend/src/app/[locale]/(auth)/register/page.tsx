"use client";

import { useState, useTransition } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { LampAuthLayout } from "@/components/auth/LampAuthLayout";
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
    <LampAuthLayout title={t("registerTitle")} subtitle={t("registerSubtitle")}>
      <form action={handleSubmit} className="space-y-3.5">
        {error && (
          <div className="rounded-xl border border-red-400/30 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-200">
            {error}
          </div>
        )}

        <div>
          <input
            name="full_name"
            type="text"
            required
            placeholder={t("fullName")}
            className="w-full rounded-xl border border-pink-400/25 bg-black/35 px-4 py-2.5 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-pink-400 focus:ring-2 focus:ring-pink-500/30"
          />
        </div>

        <div>
          <input
            name="phone"
            type="tel"
            placeholder={t("phone")}
            className="w-full rounded-xl border border-pink-400/25 bg-black/35 px-4 py-2.5 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-pink-400 focus:ring-2 focus:ring-pink-500/30"
          />
        </div>

        <div>
          <input
            name="email"
            type="email"
            required
            placeholder={t("email")}
            className="w-full rounded-xl border border-pink-400/25 bg-black/35 px-4 py-2.5 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-pink-400 focus:ring-2 focus:ring-pink-500/30"
          />
        </div>

        <div>
          <input
            name="password"
            type="password"
            required
            minLength={6}
            placeholder={t("password")}
            className="w-full rounded-xl border border-pink-400/25 bg-black/35 px-4 py-2.5 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-pink-400 focus:ring-2 focus:ring-pink-500/30"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-600 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(236,72,153,0.45)] transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
        >
          {isPending ? t("loading") : t("registerButton")}
        </button>

        <p className="pt-2 text-center text-xs text-white/60">
          {t("hasAccount")}{" "}
          <Link
            href="/login"
            className="font-medium text-pink-300 hover:text-pink-200 underline underline-offset-4"
          >
            {t("goToLogin")}
          </Link>
        </p>
      </form>
    </LampAuthLayout>
  );
}