"use client";

import { Suspense, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import { Link, useRouter } from "@/i18n/routing";
import { LampAuthLayout } from "@/components/auth/LampAuthLayout";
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
        <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-2.5 text-xs text-emerald-200">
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

      <div>
        <input
          name="email"
          type="email"
          required
          placeholder={t("email")}
          className="w-full rounded-xl border border-pink-400/25 bg-black/35 px-4 py-3 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-pink-400 focus:ring-2 focus:ring-pink-500/30"
        />
      </div>

      <div>
        <input
          name="password"
          type="password"
          required
          placeholder={t("password")}
          className="w-full rounded-xl border border-pink-400/25 bg-black/35 px-4 py-3 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-pink-400 focus:ring-2 focus:ring-pink-500/30"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-600 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(236,72,153,0.45)] transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
      >
        {isPending ? t("loading") : t("loginButton")}
      </button>

      <p className="pt-2 text-center text-xs text-white/60">
        {t("noAccount")}{" "}
        <Link
          href="/register"
          className="font-medium text-pink-300 hover:text-pink-200 underline underline-offset-4"
        >
          {t("goToRegister")}
        </Link>
      </p>
    </form>
  );
}

export default function LoginPage() {
  const t = useTranslations("Auth");

  return (
    <LampAuthLayout title={t("loginTitle")} subtitle={t("loginSubtitle")}>
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </LampAuthLayout>
  );
}