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
import { useLanguage } from "../layout/LanguageContext";
import { useBooking } from "../layout/BookingContext";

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
const departments = ["specialist", "chronic", "specialist", "preventive"];

export default function OutcomesSection() {
  const { language } = useLanguage();
  const { openBooking } = useBooking();
  const [offset, setOffset] = useState(0);
  const t = data[language];

  return (
    <section className="bg-background px-6 py-16 lg:px-12 lg:py-20">
      <div className="mx-auto max-w-[1304px]">
        <div className="mb-9 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
          <div className="min-w-0">
            <p className="mb-3 text-[10px] font-bold tracking-[0.12em] text-muted-foreground">
              — &nbsp; {t.eyebrow}
            </p>
            <h2 className="text-[32px] font-extrabold leading-tight sm:text-[40px]">
              {t.title1}
              <br />
              <span className="text-primary">{t.title2}</span>
            </h2>
            <p className="mt-3 max-w-[440px] text-xs leading-6 text-muted-foreground">
              {t.subtitle}
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button
              variant="outline"
              size="icon"
              className="rounded-full"
              aria-label={t.prev}
              onClick={() => setOffset((offset + 3) % 4)}
            >
              <ArrowLeft className="size-4 rtl:rotate-180" />
            </Button>
            <Button
              size="icon"
              className="rounded-full bg-primary text-primary-foreground shadow-sm hover:bg-primary/90"
              aria-label={t.next}
              onClick={() => setOffset((offset + 1) % 4)}
            >
              <ArrowRight className="size-4 rtl:rotate-180" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((n) => {
            const i = (n + offset) % 4;
            const Icon = icons[i] ?? HeartPulse;
            return (
              <article
                key={i}
                className="group min-w-0 rounded-2xl border border-border/70 bg-card pb-5 transition-transform motion-safe:hover:-translate-y-1"
              >
                <div className="relative">
                  <img
                    src={images[i]}
                    alt={t.titles[i]}
                    className="aspect-[1.65] w-full rounded-t-2xl object-cover"
                    loading="lazy"
                  />
                  <span className="absolute -bottom-5 start-5 grid size-11 place-items-center rounded-full border-4 border-background bg-primary text-primary-foreground">
                    <Icon className="size-5" />
                  </span>
                </div>
                <div className="px-5 pt-8">
                  <h3 className="text-sm font-bold">{t.titles[i]}</h3>
                  <p className="mt-2 min-h-10 text-[11px] leading-5 text-muted-foreground">
                    {t.descriptions[i]}
                  </p>
                  <div className="mt-3 flex justify-end">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-primary"
                      aria-label={`${t.book} ${t.titles[i]}`}
                      onClick={() => openBooking(departments[i])}
                    >
                      <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}