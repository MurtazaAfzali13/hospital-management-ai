"use client";

import {
  HeartPulse,
  Stethoscope,
  Microscope,
  Activity,
  ShieldCheck,
  Users,
  ArrowRight,
} from "lucide-react";
import { Link } from "@/i18n/routing";
import { useLanguage } from "./LanguageContext";
import { useBooking } from "./BookingContext";

const data = {
  en: {
    eye: "OUR SERVICES",
    title: "Comprehensive Healthcare Services",
    sub: "Personalized care at every stage of life, with the expertise and compassion you deserve.",
    cta: "View All Services",
    items: [
      "Primary Care",
      "Specialist Care",
      "Diagnostic Tests",
      "Chronic Care",
      "Wellness & Prevention",
      "Family Healthcare",
    ],
    desc: [
      "Everyday care, built around you and your health.",
      "Expert guidance and specialized treatment.",
      "Accurate answers for confident care decisions.",
      "Long-term support for a healthier life.",
      "Stay well with proactive, preventive care.",
      "Thoughtful healthcare for every generation.",
    ],
  },
  fa: {
    eye: "خدمات ما",
    title: "خدمات جامع مراقبت صحی",
    sub: "مراقبت شخصی در هر مرحله زندگی، با تخصص و مهربانی که سزاوار آن هستید.",
    cta: "همه خدمات",
    items: [
      "مراقبت اولیه",
      "مراقبت تخصصی",
      "آزمایش‌های تشخیصی",
      "مراقبت مزمن",
      "تندرستی و پیشگیری",
      "صحت خانواده",
    ],
    desc: [
      "مراقبت روزمره متناسب با شما.",
      "راهنمایی متخصصان و درمان تخصصی.",
      "پاسخ‌های دقیق برای تصمیم‌گیری بهتر.",
      "حمایت بلندمدت برای زندگی سالم.",
      "با مراقبت پیشگیرانه سالم بمانید.",
      "مراقبت مهربانانه برای همه نسل‌ها.",
    ],
  },
};

const icons = [
  HeartPulse,
  Stethoscope,
  Microscope,
  Activity,
  ShieldCheck,
  Users,
];
const keys = [
  "primary",
  "specialist",
  "diagnostic",
  "chronic",
  "preventive",
  "family",
];

export default function ServicesBanner() {
  const { language } = useLanguage();
  const { openBooking } = useBooking();
  const t = data[language];

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-sky-500 via-blue-600 to-blue-800 px-6 py-16 text-white lg:px-12 lg:py-20">
      <Stethoscope
        className="pointer-events-none absolute -bottom-16 -start-16 size-80 -rotate-12 opacity-15"
        strokeWidth={1}
      />
      <div className="relative mx-auto grid max-w-[1304px] items-center gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="mb-4 text-[10px] font-bold tracking-[0.12em]">
            — &nbsp; {t.eye}
          </p>
          <h2 className="max-w-sm text-[36px] font-extrabold leading-tight lg:text-[42px]">
            {t.title}
          </h2>
          <p className="mt-5 max-w-sm text-xs leading-6 text-white/85">
            {t.sub}
          </p>
          <Link
            href="/services"
            className="mt-8 inline-flex h-11 items-center gap-5 rounded-full bg-white ps-5 pe-1.5 text-xs font-bold text-slate-900 shadow-md transition-colors hover:bg-white/95"
          >
            {t.cta}
            <span className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground">
              <ArrowRight className="size-4 rtl:rotate-180" />
            </span>
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {t.items.map((item, i) => {
            const Icon = icons[i] ?? HeartPulse;
            return (
              <button
                key={item}
                type="button"
                onClick={() => openBooking(keys[i])}
                className="flex h-auto min-h-44 flex-col items-start justify-start gap-3 rounded-2xl border border-white/25 bg-white/15 p-5 text-start whitespace-normal text-white backdrop-blur-md transition-colors hover:bg-white/25"
              >
                <Icon className="size-7 shrink-0" strokeWidth={1.5} />
                <span className="text-xs font-bold">{item}</span>
                <span className="text-[10px] font-normal leading-5 text-white/85">
                  {t.desc[i]}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}