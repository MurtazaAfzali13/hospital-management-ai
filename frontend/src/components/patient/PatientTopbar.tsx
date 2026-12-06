"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import { Calendar as CalendarIcon, Menu, Globe } from "lucide-react";

interface PatientTopbarProps {
  firstName: string;
  initials: string;
  onMenuClick: () => void;
}

export function PatientTopbar({
  firstName,
  initials,
  onMenuClick,
}: PatientTopbarProps) {
  const t = useTranslations("patientWorkspace");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  // عنوان صفحه بر اساس مسیر فعلی
  const getPageTitle = () => {
    if (pathname.includes("/appointments")) return t("nav.appointments");
    if (pathname.includes("/medical-notes")) return t("nav.medicalNotes");
    if (pathname.includes("/profile")) return t("nav.profile");
    return t("nav.home");
  };

  // سلام متناسب با ساعت روز
  const hour = new Date().getHours();
  const greetingKey =
    hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";

  // تاریخ امروز به زبان فعال
  const todayFormatted = new Intl.DateTimeFormat(
    locale === "fa" ? "fa-AF" : "en-US",
    {
      weekday: "long",
      month: "long",
      day: "numeric",
    }
  ).format(new Date());

  // تغییر زبان (fa <-> en)
  const toggleLanguage = () => {
    const nextLocale = locale === "fa" ? "en" : "fa";
    const newPath = pathname.replace(`/${locale}`, `/${nextLocale}`);
    router.push(newPath);
  };

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white px-5 py-3.5 shadow-sm border border-teal-100/60">
      {/* Start: Mobile Menu + Avatar + Greeting */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 text-sm font-bold text-teal-700 border border-teal-100">
          {initials}
        </div>

        <div>
          <p className="text-xs text-slate-500">
            {t(`greeting.${greetingKey}`)},{" "}
            <span className="font-semibold text-slate-700">{firstName}</span> 👋
          </p>
          <h1 className="text-base font-bold text-slate-900">
            {getPageTitle()}
          </h1>
        </div>
      </div>

      {/* End: Date Pill & Language Switcher */}
      <div className="flex items-center gap-2.5">
        <div className="hidden sm:flex items-center gap-2 rounded-full bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-600 border border-slate-100">
          <CalendarIcon className="h-3.5 w-3.5 text-teal-600" />
          <span>{todayFormatted}</span>
        </div>

        <button
          onClick={toggleLanguage}
          className="flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-700 transition-colors hover:bg-teal-100"
          title="Switch Language"
        >
          <Globe className="h-3.5 w-3.5" />
          <span>{locale === "fa" ? "EN" : "فارسی"}</span>
        </button>
      </div>
    </header>
  );
}