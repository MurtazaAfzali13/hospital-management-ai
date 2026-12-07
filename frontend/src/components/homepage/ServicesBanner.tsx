"use client";

import {
  HeartPulse,
  Stethoscope,
  Microscope,
  Activity,
  ShieldCheck,
  Users,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";
import { Link, useRouter } from "@/i18n/routing";
import { useLanguage } from "../layout/LanguageContext";
import { useAuth } from "../layout/AuthContext";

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

export default function ServicesBanner() {
  const { language } = useLanguage();
  const router = useRouter();
  const { bookingHref, isLoading } = useAuth();
  const t = data[language];

  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(115deg,#1646b0_0%,#2f86e0_45%,#63c3f7_100%)] px-6 py-16 text-white lg:px-12 lg:py-24">
      <style>{`
        @keyframes sb-float {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-12px); }
        }
        @keyframes sb-card-in {
          from { opacity: 0; transform: translateY(22px) scale(0.96); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes sb-drift {
          0%, 100% { transform: translate(0, 0); }
          50%      { transform: translate(24px, -18px); }
        }
        .sb-float { animation: sb-float 6s ease-in-out infinite; }
        .sb-card  { animation: sb-card-in 0.7s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .sb-drift { animation: sb-drift 9s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .sb-float, .sb-card, .sb-drift { animation: none; }
        }
      `}</style>

      {/* شبکه‌ی نقطه‌ای ظریف */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.18] [background-image:radial-gradient(rgba(255,255,255,0.9)_1px,transparent_1px)] [background-size:26px_26px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />

      {/* هاله‌های نور */}
      <div
        aria-hidden
        className="sb-drift pointer-events-none absolute -top-24 end-0 -z-10 size-[520px] rounded-full bg-white/30 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 start-1/3 -z-10 size-[380px] rounded-full bg-sky-300/30 blur-[100px]"
      />

      {/* دسکتاپ: عکس گوشی طبی گوشه‌ی پایین (در RTL آینه می‌شود) */}
      <div className="sb-float pointer-events-none absolute bottom-6 start-0 hidden lg:block">
        <img
          src={t.image}
          alt={t.imageAlt}
          className="h-[320px] w-auto max-w-none select-none drop-shadow-[0_28px_38px_rgba(8,30,100,0.45)] rtl:-scale-x-100 xl:h-[360px]"
          loading="lazy"
        />
      </div>

      <div className="relative mx-auto grid max-w-[1304px] gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="flex flex-col lg:min-h-[420px]">
          <p className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-[10px] font-bold tracking-[0.14em] text-white backdrop-blur-md">
            <span className="size-1.5 animate-pulse rounded-full bg-white" />
            {t.eye}
          </p>
          <h2 className="max-w-sm text-[36px] font-extrabold leading-[1.12] tracking-tight drop-shadow-sm lg:text-[44px]">
            {t.title}
          </h2>
          <p className="mt-5 max-w-sm text-xs leading-6 text-white/90 sm:text-sm sm:leading-7">
            {t.sub}
          </p>

          {/* موبایل و تبلت: همان عکس، داخل جریان صفحه */}
          <div className="sb-float pointer-events-none lg:hidden">
            <img
              src={t.image}
              alt={t.imageAlt}
              className="-ms-6 mt-4 block h-40 w-auto max-w-none select-none drop-shadow-[0_16px_24px_rgba(8,30,100,0.4)] rtl:-scale-x-100 sm:h-48"
              loading="lazy"
            />
          </div>

          <Link
            href="/services"
            className="group relative mt-2 inline-flex h-12 w-fit items-center gap-5 overflow-hidden rounded-full bg-white ps-6 pe-1.5 text-xs font-bold text-slate-900 shadow-[0_14px_30px_-10px_rgba(8,30,100,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-10px_rgba(8,30,100,0.7)] lg:mt-auto"
          >
            {/* درخشش عبوری */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-blue-200/60 transition-all duration-700 group-hover:left-[150%]"
            />
            <span className="relative">{t.cta}</span>
            <span className="relative grid size-9 place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
              <ArrowRight className="size-4 rtl:rotate-180" />
            </span>
          </Link>
        </div>

        {/* کارت‌های خدمات */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {t.items.map((item, i) => {
            const Icon = icons[i] ?? HeartPulse;
            return (
              <button
                key={item}
                type="button"
                disabled={isLoading}
                onClick={() => router.push(bookingHref)}
                style={{ animationDelay: `${i * 90}ms` }}
                className="sb-card group relative flex h-auto min-h-44 cursor-pointer flex-col items-start justify-start gap-3 overflow-hidden rounded-3xl border border-white/70 bg-white/70 p-5 text-start whitespace-normal text-slate-900 shadow-[0_10px_34px_rgba(15,60,140,0.18)] backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:border-white hover:bg-white/95 hover:shadow-[0_24px_50px_-14px_rgba(15,60,140,0.45)] disabled:cursor-wait disabled:opacity-70"
              >
                {/* خط رنگی بالای کارت */}
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-[3px] origin-center scale-x-0 bg-gradient-to-r from-blue-500 via-sky-400 to-blue-500 transition-transform duration-500 group-hover:scale-x-100"
                />

                {/* شماره‌ی کارت */}
                <span
                  aria-hidden
                  className="absolute end-4 top-3 text-2xl font-black leading-none text-blue-900/10 transition-colors duration-500 group-hover:text-blue-600/25"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>

                {/* آیکن در کاشی گرادیانی */}
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-blue-600/10 text-blue-600 ring-1 ring-blue-600/10 transition-all duration-500 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-gradient-to-br group-hover:from-blue-600 group-hover:to-sky-400 group-hover:text-white group-hover:shadow-[0_10px_22px_-6px_rgba(37,99,235,0.7)]">
                  <Icon className="size-6" strokeWidth={1.6} />
                </span>

                <span className="text-xs font-bold sm:text-[13px]">{item}</span>
                <span className="text-[10px] font-normal leading-5 text-slate-600 sm:text-[11px]">
                  {t.desc[i]}
                </span>

                {/* فلش رزرو که با هاور ظاهر می‌شود */}
                <span
                  aria-hidden
                  className="mt-auto grid size-7 place-items-center self-end rounded-full bg-blue-600 text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 translate-y-1"
                >
                  <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}