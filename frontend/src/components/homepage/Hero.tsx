"use client";

import {
  ArrowRight,
  HeartPulse,
  Stethoscope,
  Users,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "../layout/LanguageContext";
import { useBooking } from "../layout/BookingContext";

const IMAGES = {
  bear: "/images/homepage/hero-bear.webp",
  bgDesktop: "/images/homepage/hero-bg-desktop.webp",
  bgMobile: "/images/homepage/hero-bg-mobile.webp",
};

const data = {
  en: {
    eyebrow: "MODERN & COMPASSIONATE CARE",
    title: "Complete Healthcare for Every Stage of Life",
    subtitle:
      "Personalized care, expert doctors, and modern facilities to keep you and your loved ones healthy and confident.",
    cta: "Book an Appointment",
    badge: "Patient-Focused Care",
    pills: ["Preventive Care", "Specialized Treatment", "Family Healthcare"],
    bearAlt:
      "A friendly teddy-bear doctor in a white coat, goggles and stethoscope",
  },
  fa: {
    eyebrow: "مراقبت مدرن و مهربانانه",
    title: "مراقبت کامل صحی در هر مرحله زندگی",
    subtitle:
      "مراقبت شخصی، داکتران متخصص و امکانات مدرن برای سلامتی و آرامش شما و عزیزانتان.",
    cta: "رزرو نوبت",
    badge: "مراقبت بیمارمحور",
    pills: ["مراقبت پیشگیرانه", "درمان تخصصی", "صحت خانواده"],
    bearAlt: "داکتر خرس مهربان با روپوش سفید و عینک",
  },
};

const icons = [HeartPulse, Stethoscope, Users];

export default function Hero() {
  const { language } = useLanguage();
  const { openBooking } = useBooking();
  const t = data[language];

  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-sky-400 via-[#1a8cf0] to-blue-600 text-white">
      {/* 1) پس‌زمینه ابری: موبایل و دسکتاپ جدا */}
      <picture>
        <source media="(min-width: 768px)" srcSet={IMAGES.bgDesktop} />
        <img
          src={IMAGES.bgMobile}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-bottom ltr:md:-scale-x-100"
        />
      </picture>

      {/* 2) خرسک PNG شفاف */}
      <img
        src={IMAGES.bear}
        alt={t.bearAlt}
        fetchPriority="high"
        className="pointer-events-none absolute bottom-0 start-1/2 -z-10 h-[300px] w-auto max-w-none -translate-x-1/2 object-contain object-bottom rtl:translate-x-1/2 md:start-[60%] md:h-[92%]"
      />

      {/* 3) محتوا */}
      <div className="mx-auto grid min-h-[690px] max-w-[1400px] grid-cols-1 items-start px-6 pt-10 pb-[285px] md:min-h-[590px] md:grid-cols-[1fr_1fr] md:items-center md:py-16 lg:min-h-[640px] lg:grid-cols-[0.95fr_1fr_0.45fr] lg:px-12">
        <div className="relative max-w-[500px]">
          <p className="mb-5 flex items-center gap-4 text-[10px] font-bold tracking-[0.12em]">
            {t.eyebrow}
            <span className="h-px w-12 bg-white/60" />
          </p>

          <h1 className="max-w-[490px] text-[36px] font-extrabold leading-[1.12] sm:text-[54px] lg:text-[60px]">
            {t.title}
          </h1>

          <p className="mt-6 max-w-[360px] text-sm leading-7 text-white/90">
            {t.subtitle}
          </p>

          <Button
            className="mt-8 inline-flex h-12 items-center gap-5 rounded-full bg-white ps-6 pe-1.5 text-xs font-bold text-slate-900 shadow-md hover:bg-white/95"
            onClick={() => openBooking()}
          >
            {t.cta}
            <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
              <ArrowRight className="size-4 rtl:rotate-180" />
            </span>
          </Button>

          <div className="mt-5 flex w-fit items-center gap-2 rounded-full bg-blue-700/30 px-3 py-1.5 text-[11px] text-white backdrop-blur-xs">
            <ShieldCheck className="size-4" />
            {t.badge}
          </div>
        </div>

        {/* ستون وسط: جای خرسک */}
        <div aria-hidden="true" />

        {/* کارت‌های شیشه‌ای (فقط دسکتاپ بزرگ) */}
        <div className="hidden space-y-4 lg:block">
          {t.pills.map((pill, i) => {
            const Icon = icons[i] ?? HeartPulse;
            return (
              <div
                key={pill}
                className="flex items-center gap-3 rounded-2xl border border-white/40 bg-white/30 px-4 py-4 text-slate-900 shadow-sm backdrop-blur-md"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/90 text-primary">
                  <Icon className="size-5" />
                </span>
                <span className="text-xs font-bold leading-5">{pill}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}