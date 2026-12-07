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
  Quote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/routing";
import { useLanguage } from "../layout/LanguageContext";
import { useAuth } from "../layout/AuthContext";

const data = {
  en: {
    eyebrow: "PATIENT STORIES",
    title1: "Real Results",
    title2: "From Real Care",
    subtitle:
      "See how our personalized care and medical expertise have made a positive difference in our patients’ lives.",
    titles: [
      "A Healthier Heart",
      "Confidence in Every Day",
      "Moving Forward",
      "Living Well, Feeling Better",
    ],
    descriptions: [
      "James, 62 · Cardiac care",
      "Sarah, 45 · Diabetes care",
      "Margaret, 68 · Mobility care",
      "David, 54 · Preventive care",
    ],
    prev: "Previous",
    next: "Next",
    book: "Book",
  },
  fa: {
    eyebrow: "داستان‌های بیماران",
    title1: "نتایج واقعی",
    title2: "از مراقبت واقعی",
    subtitle: "مراقبت شخصی ما تفاوت مثبتی در زندگی بیماران ایجاد می‌کند.",
    titles: [
      "قلب سالم‌تر",
      "اعتماد در هر روز",
      "حرکت به سوی آینده",
      "زندگی سالم و احساس بهتر",
    ],
    descriptions: [
      "جیمز، ۶۲ · مراقبت قلب",
      "سارا، ۴۵ · دیابت",
      "مارگارت، ۶۸ · توان‌بخشی",
      "دیوید، ۵۴ · پیشگیری",
    ],
    prev: "قبلی",
    next: "بعدی",
    book: "رزرو",
  },
};

const images = [
  "/images/homepage/health-4.webp",
  "/images/homepage/health-5.webp",
  "/images/homepage/health-6.webp",
  "/images/homepage/health-7.webp",
];
const icons = [HeartPulse, Activity, Stethoscope, ShieldCheck];

/** «James, 62 · Cardiac care» → { person: "James, 62", category: "Cardiac care" } */
function splitStory(text: string) {
  const [person, ...rest] = text.split(" · ");
  return { person: person.trim(), category: rest.join(" · ").trim() };
}

export default function PatientStories() {
  const { language } = useLanguage();
  const router = useRouter();
  const { isLoggedIn, isLoading } = useAuth();
  const [offset, setOffset] = useState(0);
  const t = data[language];

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-background via-secondary/40 to-background px-6 py-16 lg:px-12 lg:py-24">
      <style>{`
        @keyframes ps-in {
          from { opacity: 0; transform: translateY(20px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes ps-ring {
          0%   { box-shadow: 0 0 0 0 hsl(var(--primary) / 0.45); }
          100% { box-shadow: 0 0 0 12px hsl(var(--primary) / 0); }
        }
        .ps-card { animation: ps-in 0.65s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .ps-ring { animation: ps-ring 2.2s ease-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .ps-card, .ps-ring { animation: none; }
        }
      `}</style>

      {/* نورهای تزئینی */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-20 end-[10%] size-[380px] rounded-full bg-primary/15 blur-[120px]" />
        <div className="absolute -bottom-28 start-[8%] size-[420px] rounded-full bg-primary/10 blur-[130px]" />
      </div>

      {/* علامت نقل‌قول بزرگ و محو پشت عنوان */}
      <Quote
        aria-hidden
        className="pointer-events-none absolute start-6 top-10 size-40 text-primary/[0.06] rtl:-scale-x-100 lg:start-16"
        strokeWidth={1}
      />

      <div className="relative mx-auto max-w-[1304px]">
        {/* سربرگ */}
        <div className="mb-10 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
          <div className="min-w-0">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1.5 text-[10px] font-bold tracking-[0.14em] text-primary">
              <Quote className="size-3 rtl:-scale-x-100" />
              {t.eyebrow}
            </p>
            <h2 className="text-[32px] font-extrabold leading-[1.15] tracking-tight sm:text-[44px]">
              {t.title1}
              <br />
              <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                {t.title2}
              </span>
            </h2>
            <p className="mt-4 max-w-[480px] text-xs leading-6 text-muted-foreground sm:text-sm sm:leading-7">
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

        {/* کارت‌های داستان */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((n) => {
            const i = (n + offset) % 4;
            const Icon = icons[i] ?? HeartPulse;
            const { person, category } = splitStory(t.descriptions[i]);
            const initial = person.charAt(0);

            return (
              <article
                key={`${offset}-${i}`}
                style={{ animationDelay: `${n * 90}ms` }}
                className="ps-card group relative flex min-w-0 flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm transition-all duration-500 motion-safe:hover:-translate-y-2 hover:border-primary/50 hover:shadow-[0_26px_50px_-20px] hover:shadow-primary/50"
              >
                {/* عکس */}
                <div className="relative aspect-[1.35] w-full overflow-hidden">
                  <img
                    src={images[i]}
                    alt={t.titles[i]}
                    className="size-full object-cover transition-transform duration-700 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />

                  {/* نشان دسته‌ی درمان */}
                  {category && (
                    <span className="absolute start-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-black/30 px-3 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
                      <Icon className="size-3" />
                      {category}
                    </span>
                  )}

                  {/* آیکن نقل‌قول روی مرز عکس */}
                  <span className="ps-ring absolute -bottom-5 end-5 grid size-11 place-items-center rounded-full border-4 border-card bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-lg">
                    <Quote className="size-4 rtl:-scale-x-100" />
                  </span>
                </div>

                {/* متن */}
                <div className="flex flex-1 flex-col px-5 pb-5 pt-7">
                  <h3 className="text-[15px] font-bold leading-snug transition-colors duration-300 group-hover:text-primary">
                    {t.titles[i]}
                  </h3>

                  <span
                    aria-hidden
                    className="mt-3 block h-[3px] w-8 rounded-full bg-primary/60 transition-all duration-500 group-hover:w-16 group-hover:bg-primary"
                  />

                  {/* بیمار */}
                  <div className="mt-4 flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary to-primary/60 text-sm font-bold text-primary-foreground shadow-[0_6px_14px_-4px] shadow-primary/60 ring-2 ring-background">
                      {initial}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold">{person}</p>
                      {category && (
                        <p className="truncate text-[11px] text-muted-foreground">
                          {category}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* دکمه رزرو */}
                  <div className="mt-5 flex justify-end">
                    <button
                      type="button"
                      aria-label={`${t.book} ${t.titles[i]}`}
                      disabled={isLoading}
                      onClick={() =>
                        router.push(isLoggedIn ? "/dashboard/patient" : "/login")
                      }
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-primary/30 bg-primary/10 py-1 ps-4 pe-1 text-xs font-semibold text-primary transition-all duration-300 hover:border-primary hover:bg-primary hover:text-primary-foreground disabled:cursor-wait disabled:opacity-70"
                    >
                      <span>{t.book}</span>
                      <span className="grid size-7 place-items-center rounded-full bg-primary text-primary-foreground transition-all duration-300 group-hover:rotate-12 group-hover:bg-background group-hover:text-primary">
                        <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* نقطه‌های راهنما */}
        <div className="mt-9 flex items-center justify-center gap-2" role="tablist">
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