"use client";

import { Suspense, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import { Link, useRouter } from "@/i18n/routing";
import { useAuth } from "@/components/layout/AuthContext";
import { loginAction } from "@/actions/auth";

function LoginForm() {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshAuth } = useAuth();

  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isRegistered = searchParams.get("registered") === "1";

  const handleSubmit = (formData: FormData) => {
    setError(null);
    formData.append("locale", locale);

    startTransition(async () => {
      const result = await loginAction(formData);
      if (result?.error) {
        setError(result.error);
        return;
      }

      if (result?.redirectTo) {
        await refreshAuth();
        router.push(result.redirectTo);
        router.refresh();
      }
    });
  };

  return (
    <form action={handleSubmit} className="space-y-4">
      {isRegistered && !error && (
        <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2.5 text-xs text-emerald-100">
          {locale === "fa"
            ? "ثبت‌نام با موفقیت انجام شد. اکنون می‌توانید وارد حساب خود شوید."
            : "Registration successful. You can now sign in to your account."}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-400/30 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-200">
          {error}
        </div>
      )}

      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-emerald-100/80">
          {t("email")}
        </label>
        <input
          name="email"
          type="email"
          required
          placeholder={t("email")}
          className="w-full rounded-xl border border-white/15 bg-white/[0.08] px-4 py-2.5 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-emerald-300/70 focus:bg-white/[0.12] focus:ring-2 focus:ring-emerald-400/25"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-emerald-100/80">
          {t("password")}
        </label>
        <input
          name="password"
          type="password"
          required
          placeholder={t("password")}
          className="w-full rounded-xl border border-white/15 bg-white/[0.08] px-4 py-2.5 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-emerald-300/70 focus:bg-white/[0.12] focus:ring-2 focus:ring-emerald-400/25"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="mt-2 w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#4b7c6b] to-[#3a6858] py-3 text-sm font-semibold text-white shadow-lg shadow-black/25 transition hover:from-[#568c79] hover:to-[#437765] disabled:opacity-60"
      >
        {isPending ? t("loading") : t("loginButton")}
      </button>

      <p className="pt-2 text-center text-xs text-emerald-100/65">
        {t("noAccount")}{" "}
        <Link
          href="/register"
          className="font-semibold text-emerald-200 underline underline-offset-4 hover:text-white"
        >
          {t("goToRegister")}
        </Link>
      </p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}