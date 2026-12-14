"use client";

import { ArrowRight, ArrowUp } from "lucide-react";
import { Link, useRouter } from "@/i18n/routing";
import { useLanguage } from "../layout/LanguageContext";
import { useAuth } from "../layout/AuthContext";

const data = {
  en: {
    brand: "Watan",
    tag: "General Hospital",
    title: "Your health can’t wait.",
    sub: "Book an appointment with our doctors in a few clicks.",
    book: "Book an appointment",
    columns: [
      {
        title: "Hospital",
        links: [["About us", "/about"], ["Our doctors", "/doctors"], ["Services", "/services"]],
      },
      {
        title: "Patients",
        links: [["Health plans", "/health-plans"], ["Contact us", "/contact"]],
      },
    ],
    copyright: "© 2026 Watan Hospital. All rights reserved.",
    top: "Back to top",
  },
  fa: {
    brand: "شفاخانه وطن",
    tag: "شفاخانه عمومی و تخصصی",
    title: "صحت شما منتظر نمی‌ماند.",
    sub: "با چند کلیک از داکتران ما نوبت بگیرید.",
    book: "رزرو نوبت",
    columns: [
      {
        title: "شفاخانه",
        links: [["درباره ما", "/about"], ["داکتران ما", "/doctors"], ["خدمات", "/services"]],
      },
      {
        title: "بیماران",
        links: [["برنامه‌های صحی", "/health-plans"], ["تماس با ما", "/contact"]],
      },
    ],
    copyright: "© ۲۰۲۶ شفاخانه وطن. تمامی حقوق محفوظ است.",
    top: "بازگشت به بالا",
  },
};

const PULSE = "M0 40H470L495 40L515 12L540 70L565 2L590 56L605 40H1200";

export default function Footer() {
  const { language } = useLanguage();
  const router = useRouter();
  const { isLoading, bookingHref } = useAuth();
  const t = data[language];

  return (
    <footer className="relative overflow-hidden bg-[#0b1f5c] text-white dark:bg-[#071029]">
      <style>{`
        .ft-pulse { stroke-dasharray: 16 84; animation: ft-pulse 4s linear infinite; filter: drop-shadow(0 0 6px #2dd4bf); }
        @keyframes ft-pulse { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } }
        @media (prefers-reduced-motion: reduce) { .ft-pulse { display: none; } }
      `}</style>

      {/* موج ضربان قلب */}
      <svg
        aria-hidden
        viewBox="0 0 1200 72"
        preserveAspectRatio="none"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="block h-[72px] w-full"
      >
        <path d={PULSE} stroke="#2dd4bf" strokeOpacity="0.25" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        <path d={PULSE} pathLength={100} stroke="#5eead4" strokeWidth="3" className="ft-pulse" />
      </svg>

      <div className="mx-auto max-w-[1200px] px-6 lg:px-12">
        {/* دعوت به رزرو */}
        <div className="flex flex-col items-start justify-between gap-6 pb-12 pt-8 md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-extrabold leading-snug tracking-tight sm:text-5xl sm:leading-snug">
              {t.title}
            </h2>
            <p className="mt-2 text-sm text-white/70">{t.sub}</p>
          </div>
          <button
            type="button"
            disabled={isLoading}
            onClick={() => router.push(bookingHref)}
            className="group inline-flex h-14 shrink-0 cursor-pointer items-center gap-3 rounded-full bg-[#2dd4bf] px-7 text-sm font-bold text-[#071029] transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-[0_16px_40px_-10px_#2dd4bf] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-wait disabled:opacity-60"
          >
            {t.book}
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
          </button>
        </div>

        {/* برند و لینک‌ها */}
        <div className="grid grid-cols-2 gap-10 border-t border-white/15 py-10 md:grid-cols-[2fr_1fr_1fr]">
          <Link href="/" className="col-span-2 flex items-center gap-3 self-start md:col-span-1">
            <svg viewBox="0 0 64 56" aria-hidden fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="h-12 w-14 shrink-0">
              <path d="M32 14C27 3 5 3 5 20c0 3 .5 5 1.5 7M14 39c4.500 4.500 10.500 9 18 13" stroke="#5b93ff" />
              <path d="M32 14C37 3 59 3 59 20c0 12-11 22-27 32" stroke="#2dd4bf" />
              <path d="M4 33H18L24 21L31 43L38 27L42 33H50" strokeWidth="4.500" stroke="#5b93ff" />
            </svg>
            <span>
              <strong className="block text-2xl font-extrabold">{t.brand}</strong>
              <span className="block text-xs text-white/65">{t.tag}</span>
            </span>
          </Link>

          {t.columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="mb-4 text-sm font-bold text-[#5eead4]">{col.title}</h3>
              <ul className="space-y-3">
                {col.links.map(([label, href]) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="bg-gradient-to-r from-[#2dd4bf] to-[#2dd4bf] bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-1 text-sm text-white/75 transition-all duration-300 hover:bg-[length:100%_2px] hover:text-white rtl:bg-right-bottom"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 py-5 text-xs text-white/60">
          <p>{t.copyright}</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="group inline-flex cursor-pointer items-center gap-2 font-semibold transition-colors hover:text-white"
          >
            {t.top}
            <span className="grid size-9 place-items-center rounded-full border border-white/25 transition-all group-hover:-translate-y-1 group-hover:border-[#2dd4bf] group-hover:bg-[#2dd4bf] group-hover:text-[#071029]">
              <ArrowUp className="size-4" />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}