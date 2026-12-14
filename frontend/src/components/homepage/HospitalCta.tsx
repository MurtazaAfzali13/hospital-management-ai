"use client";

import { Link, useRouter } from "@/i18n/routing";
import { useLanguage } from "../layout/LanguageContext";
import { useAuth } from "../layout/AuthContext";

const data = {
  en: {
    title: "Modern Healthcare, Seamlessly Connected at Watan Hospital",
    sub: "Book appointments with our verified specialists online, track your visit status in real time, and access your medical notes securely — all in one place.",
    primaryGuest: "Book an Appointment",
    primaryLoggedIn: "Go to My Dashboard",
    secondary: "Doctor & Staff Sign In",
  },
  fa: {
    title: "خدمات صحی مدرن و یکپارچه در شفاخانه وطن",
    sub: "با داکتران متخصص ما به‌صورت آنلاین نوبت بگیرید، وضعیت ویزیت خود را زنده پیگیری کنید و به یادداشت‌های طبی خود به‌صورت امن دسترسی داشته باشید.",
    primaryGuest: "رزرو نوبت آنلاین",
    primaryLoggedIn: "ورود به داشبورد من",
    secondary: "ورود داکتران و کادر درمانی",
  },
};

/* Full-width heartbeat path (viewBox 1400 x 80) — spans edge-to-edge with 3 QRS complexes */
const ECG_PATH =
  "M0 42 L230 42 L245 34 L260 42 L278 42 L294 10 L316 72 L338 26 L354 42 " +
  "L630 42 L645 34 L660 42 L678 42 L694 10 L716 72 L738 26 L754 42 " +
  "L1040 42 L1055 34 L1070 42 L1088 42 L1104 10 L1126 72 L1148 26 L1164 42 L1400 42";

export default function HospitalCta() {
  const { language } = useLanguage();
  const { isLoggedIn, bookingHref } = useAuth();
  const router = useRouter();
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

        <div className="relative z-10">
          <h2 className="mx-auto max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-[44px]">
            {t.title}
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-6 text-slate-300/90 sm:text-[15px]">
            {t.sub}
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-6">
            <button
              type="button"
              onClick={() => router.push(bookingHref)}
              className="inline-flex h-12 cursor-pointer items-center justify-center rounded-full bg-teal-500 px-8 text-sm font-bold text-white shadow-[0_0_32px_rgba(20,184,166,0.45)] transition hover:bg-teal-400 hover:shadow-[0_0_40px_rgba(45,212,191,0.6)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-300"
            >
              {isLoggedIn ? t.primaryLoggedIn : t.primaryGuest}
            </button>

            {!isLoggedIn && (
              <Link
                href="/login"
                className="inline-flex h-12 items-center justify-center rounded-full px-4 text-sm font-bold text-white transition hover:text-teal-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-300"
              >
                {t.secondary}
              </Link>
            )}
          </div>
        </div>

        {/* Full-width Animated ECG line — always LTR, edge-to-edge */}
        <div
          dir="ltr"
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-5 h-16 w-full sm:bottom-7 sm:h-20"
        >
          <svg
            viewBox="0 0 1400 80"
            preserveAspectRatio="none"
            className="h-full w-full overflow-visible"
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
              vectorEffect="non-scaling-stroke"
            />

            {/* long soft trail */}
            <path
              className="ecg-trail"
              d={ECG_PATH}
              pathLength={1}
              stroke="#2dd4bf"
              strokeWidth="2.5"
              strokeDasharray="0.25 1.55"
              opacity="0.55"
              vectorEffect="non-scaling-stroke"
            />

            {/* glowing bright head */}
            <path
              className="ecg-head"
              d={ECG_PATH}
              pathLength={1}
              stroke="#5eead4"
              strokeWidth="5"
              strokeDasharray="0.05 1.75"
              filter="url(#ecg-glow)"
              vectorEffect="non-scaling-stroke"
            />
            <path
              className="ecg-head"
              d={ECG_PATH}
              pathLength={1}
              stroke="#ccfbf1"
              strokeWidth="2.5"
              strokeDasharray="0.05 1.75"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
      </div>
    </section>
  );
}