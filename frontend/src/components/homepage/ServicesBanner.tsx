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
import { useLanguage } from "../layout/LanguageContext";
import { useBooking } from "../layout/BookingContext";

const data = {
  en: {
    eye: "OUR SERVICES",
    title: "Comprehensive Healthcare Services",
    sub: "Personalized care at every stage of life, with the expertise and compassion you deserve.",
    cta: "View All Services",
    image: "/images/homepage/1.webp",
    imageAlt: "A stethoscope resting on a soft blue background",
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
    image: "/images/homepage/1.webp",
    imageAlt: "گوشی طبی روی پس‌زمینه آبی",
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
    <section className="relative overflow-hidden bg-[linear-gradient(115deg,#1a52c4_0%,#2f86e0_45%,#63c3f7_100%)] px-6 py-16 text-white lg:px-12 lg:py-20">
      {/* soft light bloom, top-right, like the reference */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 end-0 size-[480px] rounded-full bg-white/25 blur-3xl"
      />

      {/* Desktop: stethoscope photo in the bottom start corner. Mirrored in RTL. */}
      <img
        src={t.image}
        alt={t.imageAlt}
        className="pointer-events-none absolute bottom-6 start-0 hidden h-[320px] w-auto max-w-none select-none drop-shadow-[0_20px_30px_rgba(10,40,120,0.35)] rtl:-scale-x-100 lg:block xl:h-[360px]"
        loading="lazy"
      />

      <div className="relative mx-auto grid max-w-[1304px] gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="flex flex-col lg:min-h-[420px]">
          <p className="mb-4 text-[10px] font-bold tracking-[0.12em] text-white/85">
            — &nbsp; {t.eye}
          </p>
          <h2 className="max-w-sm text-[36px] font-extrabold leading-tight lg:text-[42px]">
            {t.title}
          </h2>
          <p className="mt-5 max-w-sm text-xs leading-6 text-white/90">
            {t.sub}
          </p>

          {/* Mobile / tablet: same photo, in the flow, bleeding to the section edge */}
          <img
            src={t.image}
            alt={t.imageAlt}
            className="pointer-events-none -ms-6 mt-4 block h-40 w-auto max-w-none select-none drop-shadow-[0_14px_20px_rgba(10,40,120,0.35)] rtl:-scale-x-100 sm:h-48 lg:hidden"
                loading="lazy"
          />

          <Link
            href="/services"
            className="relative mt-2 inline-flex h-11 w-fit items-center gap-5 rounded-full bg-white ps-5 pe-1.5 text-xs font-bold text-slate-900 shadow-lg shadow-blue-900/20 transition-colors hover:bg-white/95 lg:mt-auto"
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
                className="flex h-auto min-h-44 flex-col items-start justify-start gap-3 rounded-2xl border border-white/60 bg-white/70 p-5 text-start whitespace-normal text-slate-900 shadow-[0_8px_30px_rgba(15,60,140,0.15)] backdrop-blur-md transition-colors hover:bg-white/90"
              >
                <Icon
                  className="size-7 shrink-0 text-blue-600"
                  strokeWidth={1.5}
                />
                <span className="text-xs font-bold">{item}</span>
                <span className="text-[10px] font-normal leading-5 text-slate-600">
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
