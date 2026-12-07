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
import { useRouter } from "@/i18n/routing";
import { useLanguage } from "../layout/LanguageContext";
import { useAuth } from "../layout/AuthContext";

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
const trustIcons = [Clock, ShieldCheck, Users];

export default function ServicesDirectory() {
  const { language } = useLanguage();
  const router = useRouter();
  const { isLoggedIn, isLoading } = useAuth();
  const t = data[language];

  const handleBook = () =>
    router.push(isLoggedIn ? "/dashboard/patient" : "/login");

  return (
    <section className="relative isolate overflow-hidden bg-background px-6 py-16 lg:px-12 lg:py-24">
      <style>{`
        @keyframes sd-in {
          from { opacity: 0; transform: translateY(24px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes sd-pulse-ring {
          0%   { transform: scale(0.85); opacity: 0.7; }
          100% { transform: scale(1.7);  opacity: 0; }
        }
        .sd-in   { animation: sd-in 0.7s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .sd-ring { animation: sd-pulse-ring 2.4s ease-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .sd-in, .sd-ring { animation: none; }
        }
      `}</style>

      {/* پس‌زمینه: شبکه‌ی خطی محو و هاله‌های نور */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-60 [background-image:linear-gradient(to_right,rgba(120,120,140,0.10)_1px,transparent_1px),linear-gradient(to_bottom,rgba(120,120,140,0.10)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-28 start-[12%] -z-10 size-[420px] rounded-full bg-primary/15 blur-[120px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-36 end-[8%] -z-10 size-[460px] rounded-full bg-primary/10 blur-[140px]"
      />

      <div className="mx-auto max-w-[1304px]">
        {/* سربرگ */}
        <div className="mb-12 grid gap-8 md:grid-cols-2 md:items-end">
          <div className="sd-in">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1.5 text-[10px] font-bold tracking-[0.14em] text-primary">
              <span className="size-1.5 animate-pulse rounded-full bg-primary" />
              {t.eye}
            </p>
            <h2 className="text-[36px] font-extrabold leading-[1.15] tracking-tight sm:text-[46px]">
              {t.title1}
              <br />
              <span className="bg-gradient-to-r from-primary to-primary/55 bg-clip-text text-transparent">
                {t.title2}
              </span>
            </h2>
          </div>

          <div className="sd-in md:ps-12" style={{ animationDelay: "120ms" }}>
            <p className="max-w-sm border-s-2 border-primary/40 ps-4 text-xs leading-6 text-muted-foreground sm:text-sm sm:leading-7">
              {t.sub}
            </p>
            <Button
              className="group relative mt-6 inline-flex h-11 items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-primary to-primary/80 px-7 text-xs font-semibold text-primary-foreground shadow-[0_12px_26px_-8px] shadow-primary/60 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-8px] hover:shadow-primary/70 disabled:cursor-wait disabled:opacity-70"
              disabled={isLoading}
              onClick={handleBook}
            >
              {/* درخشش عبوری */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/25 transition-all duration-700 group-hover:left-[150%]"
              />
              <span className="relative">{t.cta}</span>
              <ArrowRight className="relative size-4 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </Button>
          </div>
        </div>

        {/* کارت‌های خدمات */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {t.items.map((item, i) => {
            const Icon = icons[i] ?? Stethoscope;
            return (
              <button
                key={item}
                type="button"
                disabled={isLoading}
                onClick={handleBook}
                style={{ animationDelay: `${i * 90}ms` }}
                className="sd-in group relative isolate flex min-h-52 cursor-pointer flex-col items-start justify-start gap-4 overflow-hidden rounded-3xl border border-border/80 bg-card p-6 text-start whitespace-normal shadow-sm transition-all duration-500 hover:-translate-y-2 hover:border-primary hover:shadow-[0_28px_50px_-20px] hover:shadow-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-wait disabled:opacity-70"
              >
                {/* لایه‌ی رنگی که از پایین بالا می‌آید */}
                <span
                  aria-hidden
                  className="absolute inset-0 -z-10 translate-y-full bg-gradient-to-br from-primary to-primary/75 transition-transform duration-500 ease-out group-hover:translate-y-0"
                />

                {/* حلقه‌های تزئینی گوشه */}
                <span
                  aria-hidden
                  className="absolute -bottom-10 -end-10 -z-10 size-36 rounded-full border border-primary/15 transition-colors duration-500 group-hover:border-white/25"
                />
                <span
                  aria-hidden
                  className="absolute -bottom-16 -end-16 -z-10 size-52 rounded-full border border-primary/10 transition-colors duration-500 group-hover:border-white/15"
                />

                {/* شماره‌ی بزرگ و محو */}
                <span
                  aria-hidden
                  className="absolute end-5 bottom-3 -z-10 text-6xl font-black leading-none text-primary/[0.07] transition-colors duration-500 group-hover:text-white/15"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>

                {/* آیکن */}
                <span className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15 transition-all duration-500 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-white group-hover:text-primary group-hover:ring-white/40">
                  <Icon className="size-7" strokeWidth={1.5} />
                </span>

                {/* فلش گوشه */}
                <span className="absolute end-5 top-5 grid size-9 place-items-center rounded-full border border-primary/25 bg-primary/10 text-primary transition-all duration-500 group-hover:translate-x-0 group-hover:rotate-45 group-hover:border-white/50 group-hover:bg-white group-hover:text-primary rtl:group-hover:-rotate-45">
                  <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                </span>

                <span className="text-[15px] font-bold transition-colors duration-500 group-hover:text-primary-foreground">
                  {item}
                </span>
                <span className="max-w-xs text-[11px] font-normal leading-5 text-muted-foreground transition-colors duration-500 group-hover:text-primary-foreground/85 sm:text-xs sm:leading-6">
                  {t.desc[i]}
                </span>
              </button>
            );
          })}
        </div>

        {/* نوار اعتماد */}
        <div
          className="sd-in mt-10 rounded-3xl bg-gradient-to-r from-primary/60 via-primary/10 to-primary/60 p-[1.5px] shadow-[0_24px_50px_-26px] shadow-primary/40"
          style={{ animationDelay: "620ms" }}
        >
          <div className="grid gap-4 rounded-[calc(1.5rem-1px)] bg-secondary/90 px-6 py-6 backdrop-blur-xl sm:grid-cols-3 sm:gap-0">
            {t.trust.map((label, i) => {
              const Icon = trustIcons[i] ?? Clock;
              return (
                <div
                  key={label}
                  className="flex items-center justify-center gap-3 text-xs font-semibold sm:border-s sm:border-border/70 sm:first:border-s-0"
                >
                  <span className="relative grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/20">
                    <span
                      aria-hidden
                      className="sd-ring absolute inset-0 rounded-full bg-primary/25"
                      style={{ animationDelay: `${i * 0.6}s` }}
                    />
                    <Icon className="relative size-5" />
                  </span>
                  {label}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}