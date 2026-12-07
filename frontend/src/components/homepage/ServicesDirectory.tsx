"use client";

import {
  Stethoscope,
  HeartPulse,
  Microscope,
  Brain,
  Baby,
  ShieldCheck,
  ArrowUpRight,
  ArrowRight,
  Clock,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "../layout/LanguageContext";
import { useBooking } from "../layout/BookingContext";

const data = {
  en: {
    eye: "COMPLETE CARE",
    title1: "Comprehensive Care for",
    title2: "Every Stage of Life",
    sub: "From everyday wellness to specialized treatments, we are here for you and your family.",
    cta: "Book an Appointment",
    items: [
      "Primary Care",
      "Specialist Care",
      "Diagnostic Services",
      "Mental Health",
      "Pediatrics",
      "Preventive Care",
    ],
    desc: [
      "Your first stop for everyday health, routine checkups, and ongoing care.",
      "Expert care from experienced specialists, tailored to your needs.",
      "Modern testing and accurate results for informed care decisions.",
      "Compassionate support for your emotional and mental wellbeing.",
      "Gentle, dedicated care for your little ones, from infancy onward.",
      "Regular screenings and guidance to keep you one step ahead.",
    ],
    trust: ["24/7 Availability", "Trusted Experts", "Patient-Focused Care"],
  },
  fa: {
    eye: "مراقبت کامل",
    title1: "مراقبت جامع در",
    title2: "هر مرحله زندگی",
    sub: "از تندرستی روزمره تا درمان تخصصی، برای شما و خانواده‌تان اینجا هستیم.",
    cta: "رزرو نوبت",
    items: [
      "مراقبت اولیه",
      "مراقبت تخصصی",
      "خدمات تشخیصی",
      "صحت روان",
      "اطفال",
      "مراقبت پیشگیرانه",
    ],
    desc: [
      "معاینات منظم و مراقبت مستمر برای صحت روزمره.",
      "مراقبت متخصصان باتجربه متناسب با نیاز شما.",
      "آزمایش‌های مدرن و نتایج دقیق برای تصمیم بهتر.",
      "حمایت مهربانانه از سلامت عاطفی و روانی شما.",
      "مراقبت ملایم و اختصاصی از فرزندان شما.",
      "بررسی منظم و راهنمایی برای پیشگیری.",
    ],
    trust: ["دسترسی شبانه‌روزی", "متخصصان مورد اعتماد", "مراقبت بیمارمحور"],
  },
};

const icons = [
  Stethoscope,
  HeartPulse,
  Microscope,
  Brain,
  Baby,
  ShieldCheck,
];
const keys = [
  "primary",
  "specialist",
  "diagnostic",
  "mental",
  "pediatrics",
  "preventive",
];
const trustIcons = [Clock, ShieldCheck, Users];

export default function ServicesDirectory() {
  const { language } = useLanguage();
  const { openBooking } = useBooking();
  const t = data[language];

  return (
    <section className="bg-background px-6 py-16 lg:px-12 lg:py-20">
      <div className="mx-auto max-w-[1304px]">
        <div className="mb-10 grid gap-6 md:grid-cols-2">
          <div>
            <p className="mb-3 text-[10px] font-bold tracking-[0.12em] text-muted-foreground">
              — &nbsp; {t.eye}
            </p>
            <h2 className="text-[36px] font-extrabold leading-tight">
              {t.title1}
              <br />
              <span className="text-primary">{t.title2}</span>
            </h2>
          </div>
          <div className="md:ps-12">
            <p className="max-w-sm text-xs leading-6 text-muted-foreground">
              {t.sub}
            </p>
            <Button
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-6 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
              onClick={() => openBooking()}
            >
              {t.cta}
              <ArrowRight className="size-4 rtl:rotate-180" />
            </Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.items.map((item, i) => {
            const Icon = icons[i] ?? Stethoscope;
            return (
              <Button
                key={item}
                variant="outline"
                className="relative h-auto min-h-44 flex-col items-start justify-start gap-4 whitespace-normal rounded-2xl border-border p-6 text-start shadow-none hover:border-primary/40"
                onClick={() => openBooking(keys[i])}
              >
                <span className="grid size-11 place-items-center rounded-full bg-secondary text-primary">
                  <Icon className="size-6" strokeWidth={1.5} />
                </span>
                <ArrowUpRight className="absolute end-5 top-5 size-4 text-primary rtl:-scale-x-100" />
                <span className="text-sm font-bold">{item}</span>
                <span className="max-w-xs text-[11px] font-normal leading-5 text-muted-foreground">
                  {t.desc[i]}
                </span>
              </Button>
            );
          })}
        </div>

        <div className="mt-8 grid gap-3 rounded-2xl bg-secondary px-6 py-5 sm:grid-cols-3">
          {t.trust.map((label, i) => {
            const Icon = trustIcons[i] ?? Clock;
            return (
              <div
                key={label}
                className="flex items-center justify-center gap-3 text-xs font-semibold"
              >
                <Icon className="size-5 text-primary" />
                {label}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}