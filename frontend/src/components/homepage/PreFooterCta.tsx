"use client";

import {
  CalendarCheck,
  ArrowRight,
  ShieldCheck,
  Clock,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { Link, useRouter } from "@/i18n/routing";
import { useLanguage } from "../layout/LanguageContext";
import { useAuth } from "../layout/AuthContext";

const data = {
  en: {
    eye: "CAREWELL CLINIC",
    title: "Book Your Healthcare Appointment Today",
    sub: "Your next step toward better health starts with a conversation. Choose your specialist and reserve your slot in seconds.",
    cta: "Book an Appointment",
    ctaDashboard: "Go to Booking Dashboard",
    secondaryCta: "Browse Doctors",
    badges: {
      instant: "Instant Confirmation",
      specialists: "Verified Specialists",
      live: "Live Queue Updates",
    },
  },
  fa: {
    eye: "شفاخانه کیرول",
    title: "همین امروز نوبت صحی خود را رزرو کنید",
    sub: "قدم بعدی به سوی سلامتی با یک گفتگو آغاز می‌شود. داکتر متخصص خود را انتخاب کنید و در چند ثانیه نوبت بگیرید.",
    cta: "رزرو نوبت آنلاین",
    ctaDashboard: "ورود به پنل رزرو نوبت",
    secondaryCta: "مشاهده داکتران",
    badges: {
      instant: "تأیید آنی نوبت",
      specialists: "داکتران متخصص",
      live: "آپدیت زنده وضعیت",
    },
  },
};

export default function PreFooterCta() {
  const { language } = useLanguage();
  const { bookingHref, isLoggedIn } = useAuth();
  const router = useRouter();
  const t = data[language];

  const handleBookClick = () => {
    router.push(bookingHref);
  };

  return (
    <section className="px-4 py-12 sm:px-6 lg:px-12">
      <div className="relative mx-auto max-w-[1304px] overflow-hidden rounded-[2rem] bg-gradient-to-br from-teal-700 via-teal-600 to-emerald-500 p-7 text-white shadow-xl shadow-teal-900/10 sm:p-10 lg:p-14">
        {/* افکت‌های نوری و دکوراتیو پس‌زمینه */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 end-0 h-72 w-72 rounded-full bg-white/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 start-10 h-64 w-64 rounded-full bg-emerald-300/20 blur-3xl"
        />

        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1.2fr_auto]">
          {/* بخش متن و آیکون */}
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold tracking-wider backdrop-blur-md">
              <Sparkles className="size-3.5 text-emerald-200" />
              <span>{t.eye}</span>
            </div>

            <div className="flex items-start gap-4">
              <span className="hidden size-14 shrink-0 place-items-center rounded-2xl border border-white/25 bg-white/15 text-white shadow-inner backdrop-blur-md sm:grid">
                <CalendarCheck className="size-7" />
              </span>
              <div>
                <h2 className="max-w-xl text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl lg:text-[2rem]">
                  {t.title}
                </h2>
                <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-teal-50/90">
                  {t.sub}
                </p>
              </div>
            </div>

            {/* ویژگی‌های کلیدی (Trust Strip) */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-1 text-xs font-medium text-teal-50/95">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4 text-emerald-200" />
                {t.badges.instant}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Stethoscope className="size-4 text-emerald-200" />
                {t.badges.specialists}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-emerald-200" />
                {t.badges.live}
              </span>
            </div>
          </div>

          {/* بخش دکمه‌های اقدام (CTA) */}
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <button
              type="button"
              onClick={handleBookClick}
              className="group inline-flex h-12 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-white px-7 text-sm font-bold text-teal-800 shadow-lg shadow-teal-950/15 transition-all duration-200 hover:-translate-y-0.5 hover:bg-teal-50"
            >
              <span>{isLoggedIn ? t.ctaDashboard : t.cta}</span>
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </button>

            <Link
              href="/doctors"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20"
            >
              <span>{t.secondaryCta}</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}