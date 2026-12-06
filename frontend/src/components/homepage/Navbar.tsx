"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Menu,
  X,
  ArrowUpRight,
  LayoutDashboard,
  LogOut,
} from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import { Link, useRouter, usePathname } from "@/i18n/routing";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "./LanguageContext";
import { useBooking } from "./BookingContext";

const navItems = [
  { key: "services", href: "/services" },
  { key: "doctors", href: "/doctors" },
  { key: "healthPlans", href: "/health-plans" },
  { key: "about", href: "/about" },
  { key: "contact", href: "/contact" },
] as const;

export default function Navbar() {
  const t = useTranslations("Navbar");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { setLanguage } = useLanguage();
  const { openBooking, openSearch } = useBooking();

  const [menu, setMenu] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [dashboardHref, setDashboardHref] = useState(
    "/dashboard/patient/profile"
  );

  useEffect(() => {
    const supabase = createClient();

    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setIsLoggedIn(false);
        return;
      }

      setIsLoggedIn(true);

      const { data: profile } = await supabase
        .from("profiles")
        .select("role, phone, tazkira_number")
        .eq("id", user.id)
        .single();

      if (profile?.role === "doctor") {
        setDashboardHref("/dashboard/doctor");
      } else if (profile?.role === "admin") {
        setDashboardHref("/dashboard/admin");
      } else {
        const isComplete = Boolean(
          profile?.phone?.trim() && profile?.tazkira_number?.trim()
        );
        setDashboardHref(
          isComplete ? "/dashboard/patient" : "/dashboard/patient/profile"
        );
      }
    };

    checkUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        checkUser();
      } else {
        setIsLoggedIn(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleLanguageChange = (nextLocale: "en" | "fa") => {
    if (nextLocale === locale) return;
    setLanguage(nextLocale);
    router.replace(pathname, { locale: nextLocale });
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setIsLoggedIn(false);
    setMenu(false);
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95 backdrop-blur-md">
      <div className="mx-auto grid h-24 max-w-[1400px] grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-6 lg:flex lg:justify-between lg:px-12">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Plus strokeWidth={4} className="size-7" />
          </span>
          <span className="min-w-0">
            <span className="block text-xl font-extrabold">{t("brand")}</span>
            <span className="block text-[9px] font-medium text-muted-foreground">
              {t("tag")}
            </span>
          </span>
        </Link>

        {/* منوی اصلی وسط (شامل داشبورد من در صورت لاگین بودن) */}
        <nav className="hidden items-center gap-6 xl:flex">
          {navItems.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className="text-xs font-semibold transition-colors hover:text-primary"
            >
              {t(item.key)}
            </Link>
          ))}

          {isLoggedIn && (
            <Link
              href={dashboardHref}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
            >
              <LayoutDashboard className="size-3.5" />
              <span>{t("dashboard")}</span>
            </Link>
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={openSearch}
            aria-label={t("search")}
          >
            <Search />
          </Button>

          <div
            className="flex items-center rounded-full border border-border bg-secondary p-1"
            dir="ltr"
          >
            <Button
              variant={locale === "en" ? "default" : "ghost"}
              size="sm"
              className={`h-7 rounded-full px-3 text-[10px] font-semibold ${
                locale === "en"
                  ? "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90"
                  : ""
              }`}
              onClick={() => handleLanguageChange("en")}
            >
              EN
            </Button>
            <Button
              variant={locale === "fa" ? "default" : "ghost"}
              size="sm"
              className={`h-7 rounded-full px-3 text-[10px] font-semibold ${
                locale === "fa"
                  ? "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90"
                  : ""
              }`}
              onClick={() => handleLanguageChange("fa")}
            >
              فارسی
            </Button>
          </div>

          {isLoggedIn ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="hidden items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-destructive lg:inline-flex"
            >
              <LogOut className="size-3.5" />
              <span>{t("signout")}</span>
            </button>
          ) : (
            <Link
              href="/login"
              className="hidden text-xs font-semibold transition-colors hover:text-primary lg:block"
            >
              {t("signin")}
            </Link>
          )}

          <Button
            className="hidden h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 md:inline-flex"
            onClick={() => openBooking()}
          >
            {t("book")}
            <ArrowUpRight className="size-4 rtl:-scale-x-100" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="xl:hidden"
            aria-label={t("menu")}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {menu && (
        <nav className="grid gap-4 border-t border-border bg-background px-6 py-6 xl:hidden">
          {navItems.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              onClick={() => setMenu(false)}
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              {t(item.key)}
            </Link>
          ))}

          {isLoggedIn ? (
            <>
              <Link
                href={dashboardHref}
                onClick={() => setMenu(false)}
                className="flex items-center gap-2 text-sm font-semibold text-primary"
              >
                <LayoutDashboard className="size-4" />
                <span>{t("dashboard")}</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex items-center gap-2 text-start text-sm font-medium text-destructive"
              >
                <LogOut className="size-4" />
                <span>{t("signout")}</span>
              </button>
            </>
          ) : (
            <Link
              href="/login"
              onClick={() => setMenu(false)}
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              {t("signin")}
            </Link>
          )}

          <Button
            className="rounded-full bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
            onClick={() => {
              setMenu(false);
              openBooking();
            }}
          >
            {t("book")}
          </Button>
        </nav>
      )}
    </header>
  );
}