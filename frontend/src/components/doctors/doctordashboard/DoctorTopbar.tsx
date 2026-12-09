"use client";

import React, { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/routing";
import { useTheme } from "next-themes";
import { Menu, Moon, Sun, Globe, Calendar, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DoctorTopbarProps {
  onOpenMobileMenu: () => void;
}

export function DoctorTopbar({ onOpenMobileMenu }: DoctorTopbarProps) {
  const t = useTranslations("DoctorDashboard.topbar");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleLocale = () => {
    const nextLocale = locale === "fa" ? "en" : "fa";
    router.replace(pathname, { locale: nextLocale });
  };

  const todayFormatted = new Intl.DateTimeFormat(
    locale === "fa" ? "fa-AF" : "en-US",
    {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  ).format(new Date());

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/60 bg-background/85 px-4 backdrop-blur-md lg:px-8">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={onOpenMobileMenu}
          aria-label={t("openMenu")}
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div className="hidden items-center gap-2 text-sm text-muted-foreground sm:flex">
          <Calendar className="h-4 w-4 text-teal-600 dark:text-teal-400" />
          <span>{todayFormatted}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* بازگشت به سایت اصلی */}
        <Link
          href="/"
          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-xl border border-border/70 bg-background px-2.5 text-xs font-medium transition-colors hover:bg-muted hover:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50"
          aria-label={t("backToSite")}
        >
          <Home className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
          <span className="hidden sm:inline">{t("backToSite")}</span>
        </Link>

        {/* تغییر زبان */}
        <Button
          variant="outline"
          size="sm"
          onClick={toggleLocale}
          className="gap-1.5 rounded-xl border-border/70 text-xs font-medium"
        >
          <Globe className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
          <span>{locale === "fa" ? "English" : "فارسی"}</span>
        </Button>

        {/* تغییر تم Light / Dark */}
        <Button
          variant="outline"
          size="icon"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          className="h-9 w-9 rounded-xl border-border/70"
          aria-label={t("toggleTheme")}
        >
          {mounted && resolvedTheme === "dark" ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4 text-teal-700" />
          )}
        </Button>
      </div>
    </header>
  );
}