"use client";

import { Link } from "@/i18n/routing";
import { useLanguage } from "../layout/LanguageContext";

const data = {
  en: {
    title: "Run your hospital on MediCue",
    sub: "Put your doctors’ time online, take bookings and payments by Mobile Money or cash, and keep reception and the app in step. Registrations are reviewed by our team before a hospital goes live.",
    register: "Register your hospital",
    staff: "Staff sign in",
  },
  fa: {
    title: "شفاخانهٔ خود را با MediCue اداره کنید",
    sub: "زمان داکتران خود را آنلاین کنید، نوبت‌ها و پرداخت‌ها را با پول موبایل یا نقدی بپذیرید و بخش پذیرش و اپلیکیشن را هماهنگ نگه دارید. ثبت‌نام‌ها پیش از فعال شدن شفاخانه توسط تیم ما بررسی می‌شوند.",
    register: "ثبت شفاخانهٔ شما",
    staff: "ورود کارمندان",
  },
};

/* Heartbeat path (viewBox 830 x 80) — flat line with two QRS complexes */
const ECG_PATH =
  "M0 37 L405 37 L438 7 L485 70 L524 23 L546 37 L725 37 L758 10 L807 68 L826 47";

export default function HospitalCta() {
  const { language } = useLanguage();
  const t = data[language];

  return (
    <section className="bg-gradient-to-b from-secondary to-background px-6 py-10 lg:px-12 lg:py-16">
      <style>{`
        @keyframes ecg-sweep {
          from { stroke-dashoffset: 0.3; }
          to   { stroke-dashoffset: -1.15; }
        }
        @keyframes ecg-breathe {
          0%, 100% { opacity: 0.18; }
          50%      { opacity: 0.32; }
        }
        .ecg-base  { animation: ecg-breathe 3.2s ease-in-out infinite; }
        .ecg-trail { animation: ecg-sweep 3.2s linear infinite; }
        .ecg-head  { animation: ecg-sweep 3.2s linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .ecg-base, .ecg-trail, .ecg-head { animation: none; }
          .ecg-base { opacity: 0.8; }
          .ecg-trail, .ecg-head { display: none; }
        }
      `}</style>

      <div className="relative mx-auto max-w-[1304px] overflow-hidden rounded-[32px] bg-[#0a1128] px-6 pb-32 pt-16 text-center sm:pb-36 lg:pt-20">
        {/* soft glow behind the content */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-0 h-64 w-[70%] -translate-x-1/2 rounded-full bg-teal-400/10 blur-3xl"
        />

        <div className="relative">
          <h2 className="mx-auto max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-[44px]">
            {t.title}
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-6 text-slate-300/90 sm:text-[15px]">
            {t.sub}
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-6">
            <Link
              href="/register-hospital"
              className="inline-flex h-12 items-center justify-center rounded-full bg-teal-500 px-8 text-sm font-bold text-white shadow-[0_0_32px_rgba(20,184,166,0.45)] transition hover:bg-teal-400 hover:shadow-[0_0_40px_rgba(45,212,191,0.6)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-300"
            >
              {t.register}
            </Link>
            <Link
              href="/staff/login"
              className="inline-flex h-12 items-center justify-center rounded-full px-4 text-sm font-bold text-white transition hover:text-teal-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-300"
            >
              {t.staff}
            </Link>
          </div>
        </div>

        {/* Animated ECG line — always LTR, never mirrored in Persian */}
        <div
          dir="ltr"
          aria-hidden
          className="pointer-events-none absolute bottom-6 left-0 w-[90%] sm:bottom-8 sm:w-[64%]"
        >
          <svg
            viewBox="0 0 830 80"
            className="h-auto w-full overflow-visible"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <defs>
              <filter id="ecg-glow" x="-10%" y="-80%" width="120%" height="260%">
                <feGaussianBlur stdDeviation="4" />
              </filter>
            </defs>

            {/* static faint line */}
            <path
              className="ecg-base"
              d={ECG_PATH}
              stroke="#14b8a6"
              strokeWidth="2.5"
            />

            {/* long soft trail */}
            <path
              className="ecg-trail"
              d={ECG_PATH}
              pathLength={1}
              stroke="#2dd4bf"
              strokeWidth="2.5"
              strokeDasharray="0.3 1.5"
              opacity="0.55"
            />

            {/* glowing bright head */}
            <path
              className="ecg-head"
              d={ECG_PATH}
              pathLength={1}
              stroke="#5eead4"
              strokeWidth="5"
              strokeDasharray="0.06 1.74"
              filter="url(#ecg-glow)"
            />
            <path
              className="ecg-head"
              d={ECG_PATH}
              pathLength={1}
              stroke="#ccfbf1"
              strokeWidth="2.5"
              strokeDasharray="0.06 1.74"
            />
          </svg>
        </div>
      </div>
    </section>
  );
}
