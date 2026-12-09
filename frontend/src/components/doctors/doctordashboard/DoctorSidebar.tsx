"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/routing";
import { useAuth } from "@/components/layout/AuthContext";
import {
  LayoutDashboard,
  CalendarClock,
  Users,
  Wallet,
  Settings,
  LogOut,
  Stethoscope,
  BadgeCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface DoctorSidebarProfile {
  id: string;
  email: string;
  fullName: string;
  fullNameEn: string | null;
  avatarUrl: string | null;
  specialty: string;
  specialtyEn: string | null;
  consultationFee: number;
  isActive: boolean;
}

interface DoctorSidebarProps {
  doctor: DoctorSidebarProfile;
  onNavigate?: () => void;
}

const NAV_ITEMS = [
  { key: "overview", href: "/dashboard/doctor", icon: LayoutDashboard, exact: true },
  { key: "appointments", href: "/dashboard/doctor/appointments", icon: CalendarClock },
  { key: "patients", href: "/dashboard/doctor/patients", icon: Users },
  { key: "earnings", href: "/dashboard/doctor/earnings", icon: Wallet },
  { key: "settings", href: "/dashboard/doctor/settings", icon: Settings },
] as const;

export function DoctorSidebar({ doctor, onNavigate }: DoctorSidebarProps) {
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations("DoctorDashboard.nav");
  const { signOut } = useAuth();

  const displayName =
    locale === "en" && doctor.fullNameEn ? doctor.fullNameEn : doctor.fullName;
  const displaySpecialty =
    locale === "en" && doctor.specialtyEn ? doctor.specialtyEn : doctor.specialty;

  const initials = displayName
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <aside className="flex h-full w-64 flex-col bg-[#163C37] text-teal-50 dark:bg-[#0D2623] select-none">
      {/* بخش بالای سایدبار: عکس، نام، ایمیل و تخصص داکتر */}
      <div className="flex flex-col items-center px-5 pt-7 pb-6 text-center">
        <div className="relative mb-3">
          <div className="flex h-20 w-20 items-center justify-center rounded-full p-1 ring-2 ring-amber-300/70 ring-offset-2 ring-offset-[#163C37] dark:ring-offset-[#0D2623]">
            {doctor.avatarUrl ? (
              <img
                src={doctor.avatarUrl}
                alt={displayName}
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-full bg-teal-700/80 text-xl font-bold text-white">
                {initials || <Stethoscope className="h-8 w-8" />}
              </div>
            )}
          </div>
          {doctor.isActive && (
            <span
              title={t("activeStatus")}
              className="absolute bottom-1 end-1 h-4 w-4 rounded-full border-2 border-[#163C37] bg-emerald-400 dark:border-[#0D2623]"
            />
          )}
        </div>

        <h2 className="line-clamp-1 text-base font-bold tracking-tight text-white">
          {displayName}
        </h2>

        {doctor.email && (
          <p className="mt-0.5 line-clamp-1 text-[11px] text-teal-200/70" dir="ltr">
            {doctor.email}
          </p>
        )}

        <div className="mt-2 inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-0.5 text-[11px] font-medium text-amber-200">
          <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-amber-300" />
          <span className="line-clamp-1">{displaySpecialty}</span>
        </div>
      </div>

      {/* منوهای سایدبار با افکت منحنی ادغام‌شده با پس‌زمینه داشبورد */}
      <nav className="mt-2 flex-1 space-y-1.5 ps-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            "exact" in item && item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <div key={item.key} className="relative">
              {isActive && (
                <svg
                  className="pointer-events-none absolute -top-5 end-0 h-5 w-5 fill-current text-background rtl:-scale-x-100"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path d="M 20 0 L 20 20 L 0 20 A 20 20 0 0 0 20 0 Z" />
                </svg>
              )}

              <Link
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "group relative flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors duration-200 rounded-s-full",
                  isActive
                    ? "bg-background font-semibold text-teal-800 dark:text-teal-300"
                    : "me-3 rounded-full text-teal-100/80 hover:bg-white/10 hover:text-white"
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5 shrink-0",
                    isActive
                      ? "text-teal-600 dark:text-teal-400"
                      : "text-amber-200/70 group-hover:text-amber-200"
                  )}
                />
                <span>{t(item.key)}</span>
              </Link>

              {isActive && (
                <svg
                  className="pointer-events-none absolute -bottom-5 end-0 h-5 w-5 fill-current text-background -scale-y-100 rtl:-scale-x-100 rtl:-scale-y-100"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path d="M 20 0 L 20 20 L 0 20 A 20 20 0 0 0 20 0 Z" />
                </svg>
              )}
            </div>
          );
        })}
      </nav>

      {/* دکمه خروج */}
      <div className="mt-auto border-t border-teal-800/60 p-4">
        <button
          type="button"
          onClick={() => signOut()}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-teal-800/80 bg-teal-900/50 px-4 py-2.5 text-sm font-medium text-teal-100 transition-colors hover:border-rose-500/40 hover:bg-rose-500/20 hover:text-rose-200"
        >
          <LogOut className="h-4 w-4" />
          <span>{t("signOut")}</span>
        </button>
      </div>
    </aside>
  );
}