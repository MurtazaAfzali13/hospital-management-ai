"use client";

import {
  Users,
  Clock,
  HeartPulse,
  Microscope,
  ArrowRight,
  ShieldCheck,
  BadgeCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/routing";
import { useLanguage } from "../layout/LanguageContext";
import { useAuth } from "@/components/layout/AuthContext";

const data = {
  en: {
    eye: "WHY CHOOSE CAREWELL",
    title: "Care You Can Trust",
    items: [
      "Experienced Medical Team",
      "Convenient & Timely Care",
      "Patient-Centered Approach",
      "Modern Facilities & Technology",
    ],
    desc: [
      "Dedicated experts who put your health first.",
      "Easy appointments and care when you need it.",
      "We listen, understand, and care for the whole you.",
      "Advanced care in a safe, welcoming environment.",
    ],
    cta: "Book an Appointment",
    badge: "Trusted Experts · Family Healthcare",
    image: "/images/homepage/health-6.webp",
  },
  fa: {
    eye: "چرا کیرول را انتخاب کنید",
    title: "مراقبت قابل اعتماد",
    items: [
      "تیم طبی باتجربه",
      "مراقبت راحت و به‌موقع",
      "رویکرد بیمارمحور",
      "امکانات و فناوری مدرن",
    ],
    desc: [
      "متخصصانی که صحت شما را اولویت می‌دهند.",
      "نوبت‌دهی آسان و مراقبت هنگام نیاز.",
      "می‌شنویم، درک می‌کنیم و همراهتان هستیم.",
      "مراقبت پیشرفته در محیطی امن و دلپذیر.",
    ],
    cta: "رزرو نوبت",
    badge: "متخصصان مورد اعتماد · صحت خانواده",
    image: "/images/homepage/health-6.webp",
  },
};

const icons = [Users, Clock, HeartPulse, Microscope];

export default function WhyChooseUs() {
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
    <section className="relative isolate overflow-hidden bg-secondary px-6 py-16 lg:px-12 lg:py-24">
      <style>{`
        @keyframes wcu-in {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes wcu-float {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-10px); }
        }
        @keyframes wcu-spin {
          to { transform: rotate(360deg); }
        }
        @keyframes wcu-ping {
          0%   { transform: scale(0.9); opacity: 0.7; }
          100% { transform: scale(1.8); opacity: 0; }
        }
        .wcu-in    { animation: wcu-in 0.75s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .wcu-float { animation: wcu-float 5.5s ease-in-out infinite; }
        .wcu-spin  { animation: wcu-spin 28s linear infinite; }
        .wcu-ping  { animation: wcu-ping 2.4s ease-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .wcu-in, .wcu-float, .wcu-spin, .wcu-ping { animation: none; }
        }
      `}</style>

      {/* پس‌زمینه: شبکه‌ی نقطه‌ای و هاله‌های نور */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-50 [background-image:radial-gradient(rgba(120,120,140,0.28)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-28 start-[6%] -z-10 size-[420px] rounded-full bg-primary/15 blur-[120px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 end-[4%] -z-10 size-[460px] rounded-full bg-primary/10 blur-[130px]"
      />

      <div className="mx-auto grid max-w-[1304px] items-center gap-14 lg:grid-cols-2">
        {/* ستون متن */}
        <div>
          <p className="wcu-in mb-5 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1.5 text-[10px] font-bold tracking-[0.14em] text-primary">
            <span className="size-1.5 animate-pulse rounded-full bg-primary" />
            {t.eye}
          </p>
          <h2
            className="wcu-in text-[40px] font-extrabold leading-[1.12] tracking-tight sm:text-[52px]"
            style={{ animationDelay: "80ms" }}
          >
            <span className="bg-gradient-to-br from-foreground via-foreground to-primary bg-clip-text text-transparent">
              {t.title}
            </span>
          </h2>

          <div className="mt-9 space-y-4">
            {t.items.map((item, i) => {
              const Icon = icons[i] ?? Users;
              return (
                <div
                  key={item}
                  style={{ animationDelay: `${180 + i * 100}ms` }}
                  className="wcu-in group relative flex items-start gap-4 overflow-hidden rounded-2xl border border-border/70 bg-background/70 p-4 pe-5 shadow-sm backdrop-blur-md transition-all duration-500 hover:-translate-y-1 hover:border-primary/50 hover:bg-background hover:shadow-[0_20px_40px_-20px] hover:shadow-primary/50"
                >
                  {/* خط رنگی کنار کارت که با هاور باز می‌شود */}
                  <span
                    aria-hidden
                    className="absolute inset-y-0 start-0 w-1 origin-top scale-y-0 bg-gradient-to-b from-primary to-primary/40 transition-transform duration-500 group-hover:scale-y-100"
                  />

                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15 transition-all duration-500 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-gradient-to-br group-hover:from-primary group-hover:to-primary/70 group-hover:text-primary-foreground group-hover:shadow-[0_10px_22px_-6px] group-hover:shadow-primary/60">
                    <Icon className="size-5" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold transition-colors duration-300 group-hover:text-primary sm:text-[15px]">
                      {item}
                    </h3>
                    <p className="mt-1 text-[11px] leading-5 text-muted-foreground sm:text-xs sm:leading-6">
                      {t.desc[i]}
                    </p>
                  </div>

                  {/* شماره‌ی محو */}
                  <span
                    aria-hidden
                    className="text-3xl font-black leading-none text-primary/10 transition-colors duration-500 group-hover:text-primary/30"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
              );
            })}
          </div>

          <Button
            className="wcu-in group relative mt-9 inline-flex h-12 items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-primary to-primary/80 px-8 text-xs font-semibold text-primary-foreground shadow-[0_12px_26px_-8px] shadow-primary/60 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-8px] hover:shadow-primary/70 disabled:cursor-wait disabled:opacity-70"
            style={{ animationDelay: "620ms" }}
            onClick={handleBooking}
            disabled={isLoading}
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

        {/* ستون تصویر */}
        <div className="wcu-in relative" style={{ animationDelay: "200ms" }}>
          {/* حلقه‌ی چرخان تزئینی */}
          <div
            aria-hidden
            className="wcu-spin pointer-events-none absolute -end-10 -top-10 size-44 rounded-full border-2 border-dashed border-primary/30"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-8 -start-8 size-40 rounded-full bg-gradient-to-br from-primary/30 to-transparent blur-2xl"
          />

          {/* قاب گرادیانی پشت عکس */}
          <div
            aria-hidden
            className="absolute inset-0 translate-x-3 translate-y-3 rounded-3xl bg-gradient-to-br from-primary/50 via-primary/20 to-transparent rtl:-translate-x-3"
          />

          <div className="group relative overflow-hidden rounded-3xl border border-white/40 shadow-[0_30px_60px_-28px] shadow-primary/50">
            <img
              src={t.image}
              alt={
                language === "en"
                  ? "A doctor listening to her patient during a consultation"
                  : "داکتر در حال مشاوره با بیمار"
              }
              className="aspect-[1.15] w-full object-cover transition-transform duration-1000 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-primary/10" />
            <div className="absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/25" />
          </div>

          {/* چیپ شناور بالا */}
          <div className="wcu-float absolute -start-4 top-8 flex items-center gap-2.5 rounded-2xl border border-white/50 bg-background/85 px-4 py-3 shadow-xl backdrop-blur-xl sm:-start-8">
            <span className="relative grid size-9 place-items-center rounded-full bg-primary/10 text-primary">
              <span
                aria-hidden
                className="wcu-ping absolute inset-0 rounded-full bg-primary/30"
              />
              <BadgeCheck className="relative size-5" />
            </span>
            <span className="text-[11px] font-bold leading-4">
              {t.items[0]}
            </span>
          </div>

          {/* نشان شیشه‌ای پایین */}
          <div className="absolute bottom-6 start-6 end-6 flex items-center gap-3 rounded-2xl border border-white/50 bg-background/85 px-5 py-4 shadow-xl backdrop-blur-xl transition-transform duration-500 hover:-translate-y-1">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-[0_8px_18px_-6px] shadow-primary/60">
              <ShieldCheck className="size-6" />
            </span>
            <span className="text-xs font-bold sm:text-[13px]">{t.badge}</span>
          </div>
        </div>
      </div>
    </section>
  );
}