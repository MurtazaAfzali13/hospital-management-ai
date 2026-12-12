"use client";

import { useState } from "react";
import {
  ArrowRight,
  Bed,
  CalendarDays,
  ChevronRight,
  HeartPulse,
  Hospital,
  Phone,
  Play,
  ShieldPlus,
  Stethoscope,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { useRouter } from "@/i18n/routing";
import { useLanguage } from "../layout/LanguageContext";
import { useAuth } from "@/components/layout/AuthContext";

/**
 * Desktop/laptop (>= lg): frontend/public/images/homepage/lifecare-background.png
 * Mobile/tablet (< lg):   frontend/public/images/homepage/hero-mobile.webp
 * In RTL (Persian) the desktop photo is mirrored so the doctor stays on the
 * opposite side of the text. Set MIRROR_IN_RTL to false to disable that.
 */
const IMAGES = {
  desktop: "/images/homepage/lifecare-background.png",
  mobile: "/images/homepage/hero-mobile.webp",
};
const MIRROR_IN_RTL = true;

const PHONE_HREF = "tel:+15551234567";
const PHONE_LABEL = "+1 (555) 123-4567";

const data = {
  en: {
    badge: "Your Health, Our Priority",
    titleLine1: "Advanced Healthcare",
    titlePre: "for a ",
    titleHighlight: "Healthier",
    titlePost: " Tomorrow",
    description:
      "Modern facilities, expert doctors, and compassionate care for you and your family.",
    services: ["Expert Doctors", "Modern Facilities", "24/7 Emergency", "Comprehensive Care"],
    cta: "Book an Appointment",
    watch: "Watch Video",
    videoMissing: "The hospital introduction video has not been added yet.",
    close: "Close",
    stats: [
      { value: "50K+", label: "Happy Patients" },
      { value: "25+", label: "Years of Experience" },
      { value: "15+", label: "Specialized Departments" },
    ],
    emergency: "Emergency Call",
    imageAlt:
      "Friendly doctor in a white coat and navy scrubs standing in front of a modern glass hospital",
  },
  fa: {
    badge: "سلامتی شما، اولویت ماست",
    titleLine1: "مراقبت پیشرفته صحی",
    titlePre: "برای فردایی ",
    titleHighlight: "سالم‌تر",
    titlePost: "",
    description:
      "امکانات مدرن، داکتران متخصص و مراقبت مهربانانه برای شما و خانواده‌تان.",
    services: ["داکتران متخصص", "امکانات مدرن", "خدمات عاجل ۲۴/۷", "مراقبت جامع"],
    cta: "رزرو نوبت",
    watch: "تماشای ویدیو",
    videoMissing: "ویدیوی معرفی شفاخانه هنوز اضافه نشده است.",
    close: "بستن",
    stats: [
      { value: "۵۰ هزار+", label: "مریض راضی" },
      { value: "۲۵+", label: "سال تجربه" },
      { value: "۱۵+", label: "بخش تخصصی" },
    ],
    emergency: "تماس عاجل",
    imageAlt: "داکتر مهربان با روپوش سفید در مقابل ساختمان مدرن شفاخانه",
  },
};

const serviceIcons = [Stethoscope, Bed, ShieldPlus, HeartPulse];
const statIcons = [Users, Trophy, Hospital];

type HeroProps = {
  /** Optional embeddable video URL (e.g. https://www.youtube.com/embed/xxxx). */
  videoUrl?: string;
};

export default function Hero({ videoUrl }: HeroProps) {
  const { language } = useLanguage();
  const router = useRouter();
  // Not logged in -> /login, logged in -> the dashboard matching role/profile state
  const { bookingHref, isLoading } = useAuth();
  const t = data[language];

  const [videoOpen, setVideoOpen] = useState(false);

  const handleBooking = () => {
    if (isLoading) return; // avoid routing to the wrong place before auth resolves
    router.push(bookingHref);
  };

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-[760px] flex-col overflow-hidden bg-[#eef5ff] text-[#0a1f5c] sm:min-h-[820px] lg:min-h-[max(860px,56.25vw)]"
    >
      <style>{`
        @keyframes lc-in {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes lc-float {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-8px); }
        }
        @keyframes lc-ping {
          0%   { transform: scale(0.9); opacity: 0.7; }
          100% { transform: scale(2.2); opacity: 0; }
        }
        @keyframes lc-shine {
          from { transform: translateX(-120%) skewX(-12deg); }
          to   { transform: translateX(320%) skewX(-12deg); }
        }
        .lc-in    { animation: lc-in 0.85s cubic-bezier(0.22, 1, 0.36, 1) backwards; }
        .lc-float { animation: lc-float 6s ease-in-out infinite; }
        .lc-ping  { animation: lc-ping 2.2s ease-out infinite; }
        .lc-cta:hover .lc-shine { animation: lc-shine 0.9s ease-out; }
        @media (prefers-reduced-motion: reduce) {
          .lc-in, .lc-float, .lc-ping, .lc-cta:hover .lc-shine { animation: none; }
        }
      `}</style>

      {/* Background photo: mobile image by default, desktop image from lg up */}
      <picture>
        <source media="(min-width: 1024px)" srcSet={IMAGES.desktop} />
        <img
          src={IMAGES.mobile}
          alt={t.imageAlt}
          fetchPriority="high"
          className={`absolute inset-0 -z-20 h-full w-full object-cover object-bottom lg:object-center ${
            MIRROR_IN_RTL ? "rtl:lg:-scale-x-100" : ""
          }`}
        />
      </picture>

      {/* Readability overlays: white fade behind the text, softer on desktop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-white/95 via-white/70 via-45% to-transparent lg:bg-gradient-to-r lg:from-white/70 lg:via-white/15 lg:via-45% lg:to-transparent rtl:lg:bg-gradient-to-l"
      />

      {/* ===== Main content ===== */}
      <div className="relative z-10 mx-auto w-full max-w-[1920px] px-5 pt-10 lg:px-20 lg:pb-[150px] lg:pt-[6vw]">
        <div className="max-w-[760px]">
          <div className="lc-in mb-5 inline-flex items-center gap-2.5 rounded-full border border-[#12b5a6]/40 bg-[#eaf3ff]/70 px-3.5 py-2 text-[13px] font-semibold backdrop-blur-sm lg:mb-7 lg:text-[14px]">
            <span className="relative flex size-2.5">
              <span className="lc-ping absolute inset-0 rounded-full bg-emerald-400" />
              <span className="relative size-2.5 rounded-full bg-emerald-500" />
            </span>
            {t.badge}
          </div>

          <h1
            id="hero-heading"
            className="lc-in text-[38px] font-extrabold leading-[1.15] tracking-tight sm:text-[54px] lg:text-[clamp(48px,4.7vw,84px)] lg:leading-[1.12]"
            style={{ animationDelay: "100ms" }}
          >
            {t.titleLine1}
            <br />
            {t.titlePre}
            <span className="text-[#1255e6]">{t.titleHighlight}</span>
            {t.titlePost}
          </h1>

          <p
            className="lc-in mt-5 max-w-[560px] text-[16px] font-medium leading-relaxed text-[#0a1f5c]/90 lg:mt-7 lg:text-[clamp(18px,1.6vw,26px)]"
            style={{ animationDelay: "200ms" }}
          >
            {t.description}
          </p>

          {/* Service cards */}
          <div
            className="lc-in mt-7 hidden max-w-[640px] grid-cols-2 gap-3 sm:grid-cols-4 lg:mt-9 lg:grid lg:max-w-[700px] lg:gap-4"
            style={{ animationDelay: "300ms" }}
            aria-label="Healthcare highlights"
          >
            {t.services.map((title, i) => {
              const Icon = serviceIcons[i];
              return (
                <div
                  key={title}
                  className="flex flex-col items-center justify-center rounded-[24px] border border-white/70 bg-white/60 px-3 py-4 text-center shadow-[0_14px_30px_-18px_rgba(18,85,230,0.45)] backdrop-blur-md transition-transform duration-300 hover:-translate-y-1.5"
                >
                  <span className="mb-1.5 flex size-12 items-center justify-center rounded-full bg-[#eaf3ff] text-[#1255e6]">
                    <Icon className="size-[28px]" strokeWidth={2.2} />
                  </span>
                  <span className="text-[14px] font-semibold leading-[1.25] lg:text-[16px]">{title}</span>
                </div>
              );
            })}
          </div>

          {/* CTAs */}
          <div
            className="lc-in mt-7 hidden flex-wrap items-center gap-x-7 gap-y-4 lg:mt-9 lg:flex"
            style={{ animationDelay: "400ms" }}
          >
            <button
              type="button"
              onClick={handleBooking}
              disabled={isLoading}
              className="lc-cta group relative flex items-center justify-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-b from-[#1a63f0] to-[#0f47d6] px-6 py-4 text-[14px] font-semibold text-white shadow-[0_18px_34px_-12px_rgba(18,85,230,0.85)] transition-all duration-300 hover:-translate-y-1 disabled:cursor-wait disabled:opacity-70"
            >
              <span
                aria-hidden
                className="lc-shine pointer-events-none absolute inset-y-0 -start-1/2 w-1/3 bg-white/30"
              />
              <CalendarDays className="relative size-[21px]" />
              <span className="relative">{t.cta}</span>
              <ArrowRight className="relative ms-1 size-5 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </button>

            <button
              type="button"
              onClick={() => setVideoOpen(true)}
              className="group flex items-center gap-3 text-[13px] font-bold"
            >
              <span className="relative flex size-12 items-center justify-center rounded-full border-2 border-[#1255e6]/25 bg-white text-[#1255e6] shadow-md transition-transform duration-300 group-hover:scale-110">
                <span className="lc-ping absolute inset-0 rounded-full border border-[#1255e6]/30" />
                <Play className="relative size-[22px] rtl:-scale-x-100" fill="currentColor" />
              </span>
              {t.watch}
            </button>
          </div>
        </div>
      </div>

      {/* Spacer so the doctor stays visible on mobile */}
      <div className="min-h-[300px] flex-1 sm:min-h-[340px] lg:hidden" aria-hidden />

      {/* Mobile-only booking button, pinned near the bottom */}
      <div className="lc-in relative z-10 px-5 pb-8 lg:hidden" style={{ animationDelay: "300ms" }}>
        <button
          type="button"
          onClick={handleBooking}
          disabled={isLoading}
          className="group relative flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-b from-[#1a63f0] to-[#0f47d6] px-6 py-4 text-[15px] font-semibold text-white shadow-[0_18px_34px_-12px_rgba(18,85,230,0.85)] transition-transform active:scale-[0.98] disabled:cursor-wait disabled:opacity-70 sm:mx-auto sm:max-w-[420px]"
        >
          <CalendarDays className="size-5" />
          <span>{t.cta}</span>
          <ArrowRight className="ms-1 size-5 rtl:rotate-180" />
        </button>
      </div>

      {/* ===== Statistics bar ===== */}
      <div
        className="lc-in relative z-10 mx-5 mb-4 hidden grid-cols-3 gap-2 rounded-[32px] bg-white/90 px-3 py-4 shadow-[0_20px_50px_-20px_rgba(10,31,92,0.45)] backdrop-blur-xl sm:px-6 lg:absolute lg:bottom-6 lg:start-6 lg:mx-0 lg:mb-0 lg:grid lg:w-[calc(100%-3rem)] lg:gap-0 lg:rounded-full lg:px-8 lg:py-4 xl:bottom-[4%] xl:start-[2.4%] xl:w-[50%]"
        style={{ animationDelay: "550ms" }}
        aria-label="Hospital statistics"
      >
        {t.stats.map(({ value, label }, i) => {
          const Icon = statIcons[i];
          return (
            <div
              key={label}
              className={`flex flex-col items-center gap-1.5 text-center sm:flex-row sm:gap-2.5 sm:text-start lg:justify-center ${
                i > 0 ? "border-s border-[#1255e6]/15 ps-2 sm:ps-0 lg:ps-4" : ""
              }`}
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#eaf3ff] text-[#1255e6] lg:size-12">
                <Icon className="size-[22px] lg:size-[27px]" strokeWidth={2.4} />
              </span>
              <div>
                <strong className="block text-[17px] font-extrabold leading-tight tracking-tight lg:text-[23px]">
                  {value}
                </strong>
                <span className="block text-[10px] font-medium leading-tight lg:text-[11.5px]">{label}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ===== Emergency card ===== */}
      <a
        href={PHONE_HREF}
        aria-label={`${t.emergency} ${PHONE_LABEL}`}
        className="lc-in lc-float relative z-10 mx-5 mb-5 hidden items-center justify-between gap-3 rounded-full bg-white px-4 py-3 shadow-[0_20px_50px_-18px_rgba(10,31,92,0.55)] transition-transform hover:-translate-y-1 lg:absolute lg:bottom-[110px] lg:end-6 lg:mx-0 lg:mb-0 lg:flex lg:justify-start xl:bottom-[4%] xl:end-[2.4%]"
        style={{ animationDelay: "650ms" }}
      >
        <span className="relative flex size-11 shrink-0 items-center justify-center rounded-full bg-[#eaf3ff] text-[#1255e6]">
          <span className="lc-ping absolute inset-0 rounded-full bg-[#1255e6]/20" />
          <Phone className="relative size-[24px]" fill="currentColor" />
        </span>
        <span className="flex-1 lg:flex-none">
          <span className="block text-[12px] font-medium">{t.emergency}</span>
          <strong dir="ltr" className="block text-start text-[17px] font-extrabold tracking-tight rtl:text-end">
            {PHONE_LABEL}
          </strong>
        </span>
        <span className="ms-1 flex size-9 shrink-0 items-center justify-center rounded-full bg-[#1255e6] text-white">
          <ChevronRight className="size-[22px] rtl:rotate-180" />
        </span>
      </a>

      {/* ===== Video modal ===== */}
      {videoOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a1f5c]/70 p-4 backdrop-blur-sm"
          onClick={() => setVideoOpen(false)}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-white p-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label={t.close}
              onClick={() => setVideoOpen(false)}
              className="absolute end-3 top-3 z-10 rounded-full bg-white/90 p-1.5 shadow hover:bg-[#eaf3ff]"
            >
              <X className="size-5" />
            </button>
            {videoUrl ? (
              <iframe
                src={videoUrl}
                title={t.watch}
                className="aspect-video w-full rounded-xl"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <p className="px-6 py-16 text-center text-sm font-semibold">{t.videoMissing}</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
