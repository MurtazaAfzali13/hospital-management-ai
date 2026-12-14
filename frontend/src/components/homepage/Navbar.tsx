"use client";

import { useEffect, useState } from "react";
import {
  Search,
  Menu,
  X,
  ArrowUpRight,
  ChevronRight,
  LayoutDashboard,
  Stethoscope,
  LogOut,
  Sun,
  Moon,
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

// لوگو: قلب دو رنگ با موج ضربان
function HeartLogo() {
  return (
    <svg
      viewBox="0 0 64 56"
      aria-hidden
      fill="none"
      strokeWidth="6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-10 w-11 shrink-0 transition-transform duration-300 group-hover:scale-110 sm:h-12 sm:w-14"
    >
      <style>{`
        .logo-pulse{stroke-dasharray:18 82;animation:logo-pulse 2.4s linear infinite}
        @keyframes logo-pulse{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}
        @media (prefers-reduced-motion:reduce){.logo-pulse{display:none}}
      `}</style>
      <path d="M32 14C27 3 5 3 5 20c0 3 .5 5 1.5 7M14 39c4.500 4.500 10.500 9 18 13" className="stroke-[#1557d6] dark:stroke-[#5b93ff]" />
      <path d="M32 14C37 3 59 3 59 20c0 12-11 22-27 32" className="stroke-[#12b3a0] dark:stroke-[#2dd4bf]" />
      <path d="M4 33H18L24 21L31 43L38 27L42 33H50" strokeWidth="4.500" className="stroke-[#1557d6] dark:stroke-[#5b93ff]" />
      <path d="M4 33H18L24 21L31 43L38 27L42 33H50" pathLength={100} strokeWidth="2" stroke="#7dd3fc" className="logo-pulse" />
    </svg>
  );
}

// کلید حالت روشن / تاریک
function ThemeToggle({ locale }: { locale: string }) {
  const [dark, setDark] = useState(false);

  // با تغییر زبان هم تم دوباره اعمال می‌شود
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("theme");
    } catch {}
    const next = saved
      ? saved === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.classList.toggle("dark", next);
    document.documentElement.style.colorScheme = next ? "dark" : "light";
    setDark(next);
  }, [locale]);

  const toggle = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    document.documentElement.style.colorScheme = next ? "dark" : "light";
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
    setDark(next);
  };

  const label =
    locale === "fa"
      ? dark ? "حالت روشن" : "حالت تاریک"
      : dark ? "Light mode" : "Dark mode";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={locale === "fa" ? "حالت تاریک" : "Dark mode"}
      title={label}
      onClick={toggle}
      className="relative grid size-9 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full border border-border bg-secondary/70 shadow-inner transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary"
    >
      <Sun className="absolute size-4 text-amber-500 transition-all duration-500 dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute size-4 rotate-90 scale-0 text-sky-300 transition-all duration-500 dark:rotate-0 dark:scale-100" />
    </button>
  );
}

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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenu(false);
  }, [pathname]);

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
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-70"
      />

      <div
        className={`mx-auto grid max-w-[1400px] grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 transition-all duration-300 sm:gap-4 sm:px-6 lg:flex lg:justify-between lg:px-12 ${
          scrolled ? "h-20" : "h-24"
        }`}
      >
        {/* لوگو */}
        <Link href="/" className="group flex min-w-0 items-center gap-2 sm:gap-3">
          <HeartLogo />
          <span className="min-w-0">
            <span className="block truncate text-base font-extrabold leading-tight text-[#0b1f5c] dark:text-white sm:text-2xl">
              {t("brand")}
            </span>
            <span className="block truncate text-[10px] font-semibold text-[#1e2f63]/75 dark:text-slate-300 sm:text-xs">
              {t("tag")}
            </span>
          </span>
        </Link>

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
            <span aria-hidden className="ms-2 h-8 w-28 animate-pulse rounded-full bg-secondary/80" />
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

        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={openSearch}
            aria-label={t("search")}
            className="rounded-full transition-colors hover:bg-primary/10 hover:text-primary"
          >
            <Search />
          </Button>

          <ThemeToggle locale={locale} />

          <div
            className="flex items-center rounded-full border border-border bg-secondary/70 p-1 shadow-inner"
            dir="ltr"
          >
            {(["en", "fa"] as const).map((lng) => (
              <Button
                key={lng}
                variant={locale === lng ? "default" : "ghost"}
                size="sm"
                className={`h-7 rounded-full px-2 text-[10px] font-semibold sm:px-3 ${
                  locale === lng
                    ? "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90"
                    : ""
                }`}
                onClick={() => handleLanguageChange(lng)}
              >
                {lng === "en" ? "EN" : "فارسی"}
              </Button>
            ))}
          </div>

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
            <div aria-hidden className="h-11 animate-pulse rounded-xl bg-secondary/80" />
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