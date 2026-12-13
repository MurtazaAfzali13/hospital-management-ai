"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Menu,
  X,
  ArrowUpRight,
  ChevronRight,
  LayoutDashboard,
  Stethoscope,
  LogOut,
} from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import { Link, useRouter, usePathname } from "@/i18n/routing";
import { useLanguage } from "../layout/LanguageContext";
import { useBooking } from "../layout/BookingContext";
import { useAuth } from "@/components/layout/AuthContext";

const navItems = [
  { key: "doctors", href: "/doctors" },
  { key: "about", href: "/about" },
] as const;

export default function Navbar() {
  const t = useTranslations("Navbar");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { setLanguage } = useLanguage();
  const { openSearch } = useBooking();
  const { isLoggedIn, isLoading, profile, dashboardHref, bookingHref, signOut } =
    useAuth();

  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isDoctor = profile?.role === "doctor";
  const dashboardLabel = isDoctor ? t("doctorDashboard") : t("dashboard");
  const DashboardIcon = isDoctor ? Stethoscope : LayoutDashboard;

  // سایه و کوچک‌شدن هدر هنگام اسکرول
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // با تغییر صفحه، منوی موبایل بسته شود
  useEffect(() => {
    setMenu(false);
  }, [pathname]);

  // آیتم فعال: صفحه‌ی دقیق یا هر زیرمسیر آن
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);
  const isDashboardActive = pathname.startsWith("/dashboard");

  const handleLanguageChange = (nextLocale: "en" | "fa") => {
    if (nextLocale === locale) return;
    setLanguage(nextLocale);
    router.replace(pathname, { locale: nextLocale });
  };

  const handleSignOut = async () => {
    setMenu(false);
    await signOut();
  };

  // رزرو نوبت: هدایت هوشمند بر اساس وضعیت لاگین، نقش و تکمیل پروفایل
  const handleBook = () => {
    setMenu(false);
    router.push(bookingHref);
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-all duration-300 ${
        scrolled
          ? "border-border/80 bg-background/85 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.18)]"
          : "border-border/40 bg-background/95"
      }`}
    >
      {/* خط نور گرادیانی بالای هدر */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-70"
      />

      <div
        className={`mx-auto grid max-w-[1400px] grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-6 transition-all duration-300 lg:flex lg:justify-between lg:px-12 ${
          scrolled ? "h-20" : "h-24"
        }`}
      >
        {/* لوگو */}
        <Link href="/" className="group flex min-w-0 items-center gap-2.5">
          <span className="relative grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-[0_8px_20px_-6px] shadow-primary/60 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105">
            <Plus strokeWidth={4} className="size-7" />
            <span className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/25" />
          </span>
          <span className="min-w-0">
            <span className="block text-xl font-extrabold tracking-tight">
              {t("brand")}
            </span>
            <span className="block text-[9px] font-medium text-muted-foreground">
              {t("tag")}
            </span>
          </span>
        </Link>

        {/* منوی اصلی وسط */}
        <nav
          aria-label="Main"
          className="hidden items-center gap-1 rounded-full border border-border/70 bg-secondary/60 p-1.5 shadow-inner xl:flex"
        >
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-300 ${
                  active
                    ? "bg-primary text-primary-foreground shadow-[0_6px_18px_-6px] shadow-primary/70"
                    : "text-foreground/70 hover:bg-background hover:text-foreground hover:shadow-sm"
                }`}
              >
                {active && (
                  <span className="size-1.5 animate-pulse rounded-full bg-primary-foreground" />
                )}
                {t(item.key)}
              </Link>
            );
          })}

          {isLoading ? (
            <span
              aria-hidden
              className="ms-2 h-8 w-28 animate-pulse rounded-full bg-secondary/80"
            />
          ) : (
            isLoggedIn && (
              <>
                <span aria-hidden className="mx-1 h-5 w-px bg-border" />
                <Link
                  href={dashboardHref}
                  aria-current={isDashboardActive ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-300 ${
                    isDoctor
                      ? isDashboardActive
                        ? "bg-teal-600 text-white shadow-[0_6px_18px_-6px] shadow-teal-600/50"
                        : "border border-teal-500/30 bg-teal-500/10 text-teal-700 hover:bg-teal-500/20 dark:text-teal-300"
                      : isDashboardActive
                        ? "bg-primary text-primary-foreground shadow-[0_6px_18px_-6px] shadow-primary/70"
                        : "bg-primary/10 text-primary hover:bg-primary/20"
                  }`}
                >
                  <DashboardIcon className="size-3.5" />
                  <span>{dashboardLabel}</span>
                </Link>
              </>
            )
          )}
        </nav>

        {/* بخش راست */}
        <div className="flex shrink-0 items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={openSearch}
            aria-label={t("search")}
            className="rounded-full transition-colors hover:bg-primary/10 hover:text-primary"
          >
            <Search />
          </Button>

          <div
            className="flex items-center rounded-full border border-border bg-secondary/70 p-1 shadow-inner"
            dir="ltr"
          >
            <Button
              variant={locale === "en" ? "default" : "ghost"}
              size="sm"
              className={`h-7 rounded-full px-3 text-[10px] font-semibold ${
                locale === "en"
                  ? "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90"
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
                  ? "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90"
                  : ""
              }`}
              onClick={() => handleLanguageChange("fa")}
            >
              فارسی
            </Button>
          </div>

          {/* ورود / خروج (تا مشخص شدن وضعیت لاگین، جای خالی نگه می‌دارد) */}
          {isLoading ? (
            <span className="hidden h-4 w-14 animate-pulse rounded-full bg-secondary lg:block" />
          ) : isLoggedIn ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive lg:inline-flex"
            >
              <LogOut className="size-3.5" />
              <span>{t("signout")}</span>
            </button>
          ) : (
            <Link
              href="/login"
              aria-current={isActive("/login") ? "page" : undefined}
              className={`hidden rounded-full px-4 py-2 text-xs font-semibold transition-colors lg:block ${
                isActive("/login")
                  ? "bg-primary/10 text-primary"
                  : "hover:bg-primary/10 hover:text-primary"
              }`}
            >
              {t("signin")}
            </Link>
          )}

          <Button
            className="group relative hidden h-10 items-center gap-1.5 overflow-hidden rounded-full bg-gradient-to-r from-primary to-primary/80 px-5 text-xs font-semibold text-primary-foreground shadow-[0_8px_22px_-6px] shadow-primary/60 transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-6px] hover:shadow-primary/70 disabled:cursor-wait disabled:opacity-70 md:inline-flex"
            disabled={isLoading}
            onClick={handleBook}
          >
            {/* درخشش عبوری روی دکمه */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/25 transition-all duration-700 group-hover:left-[150%]"
            />
            <span className="relative">{t("book")}</span>
            <ArrowUpRight className="relative size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="rounded-full xl:hidden"
            aria-label={t("menu")}
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {/* منوی موبایل */}
      {menu && (
        <nav
          aria-label="Mobile"
          className="grid gap-2 border-t border-border bg-background/95 px-6 py-5 backdrop-blur-xl xl:hidden"
        >
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={() => setMenu(false)}
                aria-current={active ? "page" : undefined}
                className={`flex items-center justify-between rounded-xl border-s-4 px-4 py-3 text-sm font-semibold transition-all ${
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-transparent hover:bg-secondary"
                }`}
              >
                <span>{t(item.key)}</span>
                <ChevronRight
                  className={`size-4 transition-opacity rtl:rotate-180 ${
                    active ? "opacity-100" : "opacity-0"
                  }`}
                />
              </Link>
            );
          })}

          {isLoading ? (
            <div
              aria-hidden
              className="h-11 animate-pulse rounded-xl bg-secondary/80"
            />
          ) : isLoggedIn ? (
            <>
              <Link
                href={dashboardHref}
                onClick={() => setMenu(false)}
                aria-current={isDashboardActive ? "page" : undefined}
                className={`flex items-center gap-2 rounded-xl border-s-4 px-4 py-3 text-sm font-semibold transition-all ${
                  isDoctor
                    ? isDashboardActive
                      ? "border-teal-600 bg-teal-500/10 text-teal-700 dark:text-teal-300"
                      : "border-transparent text-teal-700 hover:bg-teal-500/10 dark:text-teal-300"
                    : isDashboardActive
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-transparent text-primary hover:bg-primary/5"
                }`}
              >
                <DashboardIcon className="size-4" />
                <span>{dashboardLabel}</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex items-center gap-2 rounded-xl border-s-4 border-transparent px-4 py-3 text-start text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
              >
                <LogOut className="size-4" />
                <span>{t("signout")}</span>
              </button>
            </>
          ) : (
            <Link
              href="/login"
              onClick={() => setMenu(false)}
              aria-current={isActive("/login") ? "page" : undefined}
              className={`rounded-xl border-s-4 px-4 py-3 text-sm font-semibold transition-all ${
                isActive("/login")
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-transparent hover:bg-secondary"
              }`}
            >
              {t("signin")}
            </Link>
          )}

          <Button
            className="mt-2 h-11 rounded-full bg-gradient-to-r from-primary to-primary/80 font-semibold text-primary-foreground shadow-[0_8px_22px_-6px] shadow-primary/60 hover:opacity-95 disabled:cursor-wait disabled:opacity-70"
            disabled={isLoading}
            onClick={handleBook}
          >
            {t("book")}
          </Button>
        </nav>
      )}
    </header>
  );
}