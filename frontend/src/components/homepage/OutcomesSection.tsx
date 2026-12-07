"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  HeartPulse,
  Activity,
  Stethoscope,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/routing";
import { useLanguage } from "../layout/LanguageContext";
import { useAuth } from "../layout/AuthContext";

const data = {
  en: {
    eyebrow: "PATIENT OUTCOMES",
    title1: "Real Care,",
    title2: "Real Results",
    subtitle:
      "Personalized care pathways for your heart, your health, and your everyday wellbeing.",
    titles: [
      "Heart Health Improvement",
      "Diabetes Management",
      "Pain & Mobility Care",
      "Preventive Wellness",
    ],
    descriptions: [
      "Expert heart care for a stronger, healthier tomorrow.",
      "Better control and a healthier life, one step at a time.",
      "Personalized support to restore movement and comfort.",
      "Proactive care for lifelong health and wellbeing.",
    ],
    prev: "Previous",
    next: "Next",
    book: "Book",
  },
  fa: {
    eyebrow: "نتایج بیماران",
    title1: "مراقبت واقعی،",
    title2: "نتایج واقعی",
    subtitle: "مراقبت شخصی برای قلب، سلامتی و تندرستی روزمره شما.",
    titles: [
      "بهبود صحت قلب",
      "مدیریت دیابت",
      "مراقبت درد و حرکت",
      "تندرستی پیشگیرانه",
    ],
    descriptions: [
      "مراقبت تخصصی برای فردایی سالم‌تر.",
      "کنترل بهتر و زندگی سالم، قدم به قدم.",
      "حمایت شخصی برای حرکت و آرامش.",
      "مراقبت فعال برای سلامتی پایدار.",
    ],
    prev: "قبلی",
    next: "بعدی",
    book: "رزرو",
  },
};

const images = [
  "/images/homepage/health-1.webp",
  "/images/homepage/health-2.webp",
  "/images/homepage/health-3.webp",
  "/images/homepage/health-4.webp",
];
const icons = [HeartPulse, Activity, Stethoscope, ShieldCheck];

export default function OutcomesSection() {
  const { language } = useLanguage();
  const router = useRouter();
  const { bookingHref, isLoading } = useAuth();
  const [offset, setOffset] = useState(0);
  const t = data[language];

  return (
    <section className="relative overflow-hidden bg-background px-6 py-16 lg:px-12 lg:py-24">
      <style>{`
        @keyframes outcomes-in {
          from { opacity: 0; transform: translateY(18px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .outcomes-card { animation: outcomes-in 0.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
        @media (prefers-reduced-motion: reduce) {
          .outcomes-card { animation: none; }
        }
      `}</style>

      {/* نورهای تزئینی پس‌زمینه */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 start-[8%] size-[360px] rounded-full bg-primary/15 blur-[110px]" />
        <div className="absolute -bottom-32 end-[6%] size-[420px] rounded-full bg-primary/10 blur-[130px]" />
      </div>

      <div className="relative mx-auto max-w-[1304px]">
        {/* سربرگ */}
        <div className="mb-10 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
          <div className="min-w-0">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1.5 text-[10px] font-bold tracking-[0.14em] text-primary">
              <span className="size-1.5 animate-pulse rounded-full bg-primary" />
              {t.eyebrow}
            </p>
            <h2 className="text-[32px] font-extrabold leading-[1.15] tracking-tight sm:text-[44px]">
              {t.title1}
              <br />
              <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                {t.title2}
              </span>
            </h2>
            <p className="mt-4 max-w-[460px] text-xs leading-6 text-muted-foreground sm:text-sm sm:leading-7">
              {t.subtitle}
            </p>
          </div>

          <div className="flex shrink-0 gap-2.5">
            <Button
              variant="outline"
              size="icon"
              className="size-11 rounded-full border-border/80 bg-background/70 backdrop-blur transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:text-primary"
              aria-label={t.prev}
              onClick={() => setOffset((offset + 3) % 4)}
            >
              <ArrowLeft className="size-4 rtl:rotate-180" />
            </Button>
            <Button
              size="icon"
              className="size-11 rounded-full bg-gradient-to-br from-primary to-primary/75 text-primary-foreground shadow-[0_10px_24px_-8px] shadow-primary/70 transition-all hover:-translate-y-0.5 hover:opacity-95"
              aria-label={t.next}
              onClick={() => setOffset((offset + 1) % 4)}
            >
              <ArrowRight className="size-4 rtl:rotate-180" />
            </Button>
          </div>
        </div>

        {/* کارت‌ها */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((n) => {
            const i = (n + offset) % 4;
            const Icon = icons[i] ?? HeartPulse;
            return (
              <article
                key={`${offset}-${i}`}
                className="outcomes-card group relative isolate min-w-0 overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm transition-all duration-500 motion-safe:hover:-translate-y-2 hover:border-primary/50 hover:shadow-[0_24px_50px_-18px] hover:shadow-primary/50"
                style={{ animationDelay: `${n * 80}ms` }}
              >
                <div className="relative aspect-[16/11] w-full sm:aspect-[4/5]">
                  <img
                    src={images[i]}
                    alt={t.titles[i]}
                    className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-110"
                    loading="lazy"
                  />

                  {/* گرادیان خوانایی متن */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/5" />
                  {/* رنگ تم هنگام هاور */}
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/50 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                  {/* آیکن شیشه‌ای بالا */}
                  <span className="absolute start-4 top-4 grid size-12 place-items-center rounded-2xl border border-white/25 bg-white/15 text-white shadow-lg backdrop-blur-md transition-all duration-500 group-hover:scale-110 group-hover:border-white/50 group-hover:bg-primary">
                    <Icon className="size-5" />
                  </span>

                  {/* شماره کارت */}
                  <span className="absolute end-4 top-4 text-3xl font-black leading-none text-white/25 transition-colors duration-500 group-hover:text-white/60">
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  {/* محتوای پایین کارت */}
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <span
                      aria-hidden
                      className="mb-3 block h-[3px] w-8 rounded-full bg-primary transition-all duration-500 group-hover:w-16"
                    />
                    <h3 className="text-base font-bold leading-snug text-white">
                      {t.titles[i]}
                    </h3>
                    <p className="mt-2 min-h-10 text-[11px] leading-5 text-white/75 sm:text-xs">
                      {t.descriptions[i]}
                    </p>

                    <button
                      type="button"
                      aria-label={`${t.book} ${t.titles[i]}`}
                      disabled={isLoading}
                      onClick={() => router.push(bookingHref)}
                      className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/10 py-1.5 ps-4 pe-1.5 text-xs font-semibold text-white backdrop-blur-md transition-all duration-300 hover:border-primary hover:bg-primary disabled:cursor-wait disabled:opacity-70"
                    >
                      <span>{t.book}</span>
                      <span className="grid size-7 place-items-center rounded-full bg-white text-primary transition-transform duration-300 group-hover:rotate-12">
                        <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* نقطه‌های راهنما (کلیک‌پذیر) */}
        <div className="mt-8 flex items-center justify-center gap-2" role="tablist">
          {[0, 1, 2, 3].map((d) => (
            <button
              key={d}
              type="button"
              role="tab"
              aria-selected={offset === d}
              aria-label={`${d + 1}`}
              onClick={() => setOffset(d)}
              className={`h-2 cursor-pointer rounded-full transition-all duration-500 ${
                offset === d
                  ? "w-8 bg-primary shadow-[0_0_12px] shadow-primary/70"
                  : "w-2 bg-border hover:bg-primary/40"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}