"use client";

import {
  ArrowRight,
  HeartPulse,
  Stethoscope,
  Users,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/routing";
import { useLanguage } from "../layout/LanguageContext";
import { useAuth } from "@/components/layout/AuthContext";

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

// ذرات نورانی معلق (موقعیت، اندازه، تأخیر، مدت)
const PARTICLES = [
  { l: "6%", t: "16%", s: 10, d: 0, u: 9 },
  { l: "18%", t: "62%", s: 6, d: 1.2, u: 11 },
  { l: "34%", t: "10%", s: 8, d: 0.6, u: 10 },
  { l: "52%", t: "26%", s: 5, d: 2.1, u: 12 },
  { l: "70%", t: "12%", s: 9, d: 1.6, u: 9 },
  { l: "86%", t: "44%", s: 7, d: 0.3, u: 13 },
  { l: "92%", t: "78%", s: 5, d: 2.6, u: 10 },
  { l: "44%", t: "70%", s: 6, d: 1.9, u: 11 },
];

// مسیر نوار قلب تزئینی
const ECG_PATH =
  "M0 54 H150 L164 44 L178 54 L200 54 L212 22 L230 80 L248 42 L262 54 " +
  "H520 L534 44 L548 54 L570 54 L582 22 L600 80 L618 42 L632 54 " +
  "H890 L904 44 L918 54 L940 54 L952 22 L970 80 L988 42 L1002 54 H1200";

export default function Hero() {
  const { language } = useLanguage();
  const router = useRouter();
  // bookingHref: لاگین نباشد → /login ، لاگین باشد → داشبورد مناسب نقش و وضعیت پروفایل
  const { bookingHref, isLoading } = useAuth();
  const t = data[language];

  const handleBooking = () => {
    if (isLoading) return; // تا مشخص شدن وضعیت لاگین، مسیر اشتباه نرود
    router.push(bookingHref);
  };

  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-sky-400 via-[#1a8cf0] to-blue-600 text-white">
      <style>{`
        @keyframes hero-in {
          from { opacity: 0; transform: translateY(26px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes hero-drift {
          0%, 100% { transform: translate(0, 0); opacity: 0.35; }
          50%      { transform: translate(14px, -26px); opacity: 0.9; }
        }
        @keyframes hero-float {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-12px); }
        }
        @keyframes hero-breathe {
          0%, 100% { scale: 1; }
          50%      { scale: 1.025; }
        }
        @keyframes hero-glow {
          0%, 100% { opacity: 0.55; }
          50%      { opacity: 0.95; }
        }
        @keyframes hero-sweep {
          from { -webkit-mask-position: -100% 0; mask-position: -100% 0; }
          to   { -webkit-mask-position: 200% 0;  mask-position: 200% 0; }
        }
        @keyframes hero-ping {
          0%   { transform: scale(0.9); opacity: 0.7; }
          100% { transform: scale(1.9); opacity: 0; }
        }
        .hero-in      { animation: hero-in 0.85s cubic-bezier(0.22, 1, 0.36, 1) backwards; }
        .hero-drift   { animation: hero-drift 10s ease-in-out infinite; }
        .hero-float   { animation: hero-float 6s ease-in-out infinite; }
        .hero-breathe { transform-origin: 50% 100%; animation: hero-breathe 5s ease-in-out infinite; }
        .hero-glow    { animation: hero-glow 5s ease-in-out infinite; }
        .hero-ping    { animation: hero-ping 2.4s ease-out infinite; }
        .hero-ecg-pulse {
          -webkit-mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.25) 55%, #000 92%, transparent 100%);
          mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.25) 55%, #000 92%, transparent 100%);
          -webkit-mask-size: 35% 100%;
          mask-size: 35% 100%;
          -webkit-mask-repeat: no-repeat;
          mask-repeat: no-repeat;
          animation: hero-sweep 4s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-in, .hero-drift, .hero-float, .hero-breathe, .hero-glow,
          .hero-ping, .hero-ecg-pulse { animation: none; }
          .hero-ecg-pulse { -webkit-mask-image: none; mask-image: none; }
        }
      `}</style>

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

      {/* پوشش رنگی ملایم برای عمق */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-20 bg-gradient-to-t from-blue-700/35 via-transparent to-sky-300/20"
      />

      {/* ذرات نورانی معلق */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className="hero-drift absolute rounded-full bg-white/70 blur-[1.5px]"
            style={{
              left: p.l,
              top: p.t,
              width: p.s,
              height: p.s,
              animationDelay: `${p.d}s`,
              animationDuration: `${p.u}s`,
            }}
          />
        ))}
      </div>

      {/* نوار قلب تزئینی (چپ به راست، مستقل از RTL) */}
      <div
        dir="ltr"
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[56%] -z-10 hidden h-20 md:block"
      >
        <svg
          viewBox="0 0 1200 90"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          fill="none"
        >
          <path
            d={ECG_PATH}
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div
          className="hero-ecg-pulse absolute inset-0"
          style={{
            filter:
              "drop-shadow(0 0 6px rgba(255,255,255,0.95)) drop-shadow(0 0 14px rgba(186,230,253,0.85))",
          }}
        >
          <svg
            viewBox="0 0 1200 90"
            preserveAspectRatio="none"
            className="h-full w-full"
            fill="none"
          >
            <path
              d={ECG_PATH}
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
      </div>

      {/* هاله‌ی نور پشت خرسک */}
      <div
        aria-hidden
        className="hero-glow pointer-events-none absolute bottom-[4%] start-1/2 -z-10 size-[340px] -translate-x-1/2 rounded-full bg-white/45 blur-[90px] rtl:translate-x-1/2 md:start-[60%] md:size-[620px]"
      />

      {/* 2) خرسک PNG شفاف (تنفس آرام با ویژگی scale تا با وسط‌چین‌سازی تداخل نکند) */}
      <img
        src={IMAGES.bear}
        alt={t.bearAlt}
        fetchPriority="high"
        className="hero-breathe pointer-events-none absolute bottom-0 start-1/2 -z-10 h-[300px] w-auto max-w-none -translate-x-1/2 object-contain object-bottom drop-shadow-[0_24px_40px_rgba(8,30,100,0.35)] rtl:translate-x-1/2 md:start-[60%] md:h-[92%]"
      />

      {/* نشان نبض‌دار شناور کنار خرسک (تزئینی) */}
      <div
        aria-hidden
        className="hero-float pointer-events-none absolute bottom-[200px] end-6 md:bottom-[48%] md:end-[24%]"
      >
        <span className="relative grid size-14 place-items-center rounded-2xl border border-white/50 bg-white/25 text-white shadow-[0_14px_30px_-10px_rgba(8,30,100,0.6)] backdrop-blur-xl">
          <span className="hero-ping absolute inset-0 rounded-2xl bg-white/30" />
          <HeartPulse className="relative size-6" />
        </span>
      </div>

      {/* 3) محتوا */}
      <div className="mx-auto grid min-h-[690px] max-w-[1400px] grid-cols-1 items-start px-6 pt-10 pb-[285px] md:min-h-[590px] md:grid-cols-[1fr_1fr] md:items-center md:py-16 lg:min-h-[640px] lg:grid-cols-[0.95fr_1fr_0.45fr] lg:px-12">
        <div className="relative max-w-[500px]">
          <p className="hero-in mb-6 inline-flex items-center gap-3 rounded-full border border-white/40 bg-white/15 py-1.5 pe-4 ps-3 text-[10px] font-bold tracking-[0.14em] shadow-sm backdrop-blur-md">
            <span className="relative flex size-2">
              <span className="hero-ping absolute inset-0 rounded-full bg-white" />
              <span className="relative size-2 rounded-full bg-white" />
            </span>
            {t.eyebrow}
          </p>

          <h1
            className="hero-in max-w-[490px] bg-gradient-to-b from-white via-white to-sky-100 bg-clip-text text-[36px] font-extrabold leading-[1.12] tracking-tight text-transparent drop-shadow-[0_6px_18px_rgba(8,30,100,0.25)] sm:text-[54px] lg:text-[60px]"
            style={{ animationDelay: "120ms" }}
          >
            {t.title}
          </h1>

          <p
            className="hero-in mt-6 max-w-[380px] border-s-2 border-white/50 ps-4 text-sm leading-7 text-white/90"
            style={{ animationDelay: "240ms" }}
          >
            {t.subtitle}
          </p>

          <div className="hero-in" style={{ animationDelay: "360ms" }}>
            <Button
              className="group relative mt-8 inline-flex h-14 items-center gap-5 overflow-hidden rounded-full bg-white ps-7 pe-2 text-xs font-bold text-slate-900 shadow-[0_18px_36px_-12px_rgba(8,30,100,0.7)] transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-[0_24px_44px_-12px_rgba(8,30,100,0.8)] disabled:cursor-wait disabled:opacity-70"
              onClick={handleBooking}
              disabled={isLoading}
            >
              {/* درخشش عبوری */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-sky-200/70 transition-all duration-700 group-hover:left-[150%]"
              />
              <span className="relative">{t.cta}</span>
              <span className="relative grid size-10 place-items-center rounded-full bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-[0_8px_18px_-4px] shadow-primary/70 transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                <ArrowRight className="size-4 rtl:rotate-180" />
              </span>
            </Button>

            <div className="mt-5 flex w-fit items-center gap-2 rounded-full border border-white/25 bg-blue-700/30 px-3.5 py-1.5 text-[11px] text-white shadow-sm backdrop-blur-md">
              <ShieldCheck className="size-4" />
              {t.badge}
            </div>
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
                className="hero-in"
                style={{ animationDelay: `${480 + i * 130}ms` }}
              >
                {/* لایه‌ی شناور جدا از لایه‌ی هاور، تا transformها تداخل نکنند */}
                <div
                  className="hero-float"
                  style={{ animationDelay: `${i * 0.9}s` }}
                >
                  <div className="group relative flex items-center gap-3 overflow-hidden rounded-2xl border border-white/50 bg-white/30 px-4 py-4 text-slate-900 shadow-[0_14px_30px_-14px_rgba(8,30,100,0.55)] backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:border-white hover:bg-white/60 hover:shadow-[0_22px_40px_-14px_rgba(8,30,100,0.65)]">
                    {/* خط رنگی کنار کارت */}
                    <span
                      aria-hidden
                      className="absolute inset-y-0 start-0 w-1 origin-top scale-y-0 bg-gradient-to-b from-primary to-sky-400 transition-transform duration-500 group-hover:scale-y-100"
                    />
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/90 text-primary shadow-sm transition-all duration-500 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-gradient-to-br group-hover:from-primary group-hover:to-primary/70 group-hover:text-primary-foreground">
                      <Icon className="size-5" />
                    </span>
                    <span className="text-xs font-bold leading-5">{pill}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}