"use client";

import React, { useState, useRef } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useRouter, usePathname } from "@/i18n/routing";

interface LampAuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function LampAuthLayout({
  title,
  subtitle,
  children,
}: LampAuthLayoutProps) {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const [isOn, setIsOn] = useState(false);
  const [pullOffset, setPullOffset] = useState(0);
  const isDraggingRef = useRef(false);
  const startYRef = useRef(0);
  const didDragToggleRef = useRef(false);

  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    didDragToggleRef.current = false;
    startYRef.current = e.clientY;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const delta = Math.max(0, Math.min(50, e.clientY - startYRef.current));
    setPullOffset(delta);
    if (delta > 24 && !didDragToggleRef.current) {
      didDragToggleRef.current = true;
      setIsOn((prev) => !prev);
    }
  };

  const handlePointerUp = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (!didDragToggleRef.current && pullOffset < 10) {
      setPullOffset(24);
      setIsOn((prev) => !prev);
      setTimeout(() => setPullOffset(0), 180);
    } else {
      setPullOffset(0);
    }
  };

  const toggleLocale = () => {
    const nextLocale = locale === "fa" ? "en" : "fa";
    router.replace(pathname, { locale: nextLocale });
  };

  return (
    <div
      dir="ltr"
      className="relative min-h-screen w-full overflow-x-hidden bg-[#050308] text-white flex items-center justify-center py-6 px-4 select-none"
    >
      {/* دکمه تغییر زبان */}
      <button
        type="button"
        onClick={toggleLocale}
        className="fixed top-5 right-5 z-50 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-white/80 backdrop-blur-md transition hover:bg-white/15 hover:text-white cursor-pointer"
      >
        {locale === "fa" ? "English" : "فارسی"}
      </button>

      {/* نور پس‌زمینه و ذرات معلق گل‌آبی */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          isOn ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="absolute top-[10%] left-[55%] -translate-x-1/2 h-[540px] w-[540px] rounded-full bg-fuchsia-500/20 blur-[120px]" />
        <div className="absolute top-[22%] left-[58%] -translate-x-1/2 h-[340px] w-[400px] rounded-full bg-pink-500/25 blur-[95px]" />

        <span className="absolute top-[14%] left-[20%] h-3 w-3 rounded-full bg-pink-400/30 blur-[2px] animate-pulse" />
        <span className="absolute top-[26%] left-[80%] h-4 w-4 rounded-full bg-fuchsia-400/25 blur-[3px] animate-pulse" />
        <span className="absolute top-[65%] left-[24%] h-2.5 w-2.5 rounded-full bg-pink-300/30 blur-[2px] animate-pulse" />
        <span className="absolute top-[76%] left-[82%] h-3.5 w-3.5 rounded-full bg-purple-400/25 blur-[3px] animate-pulse" />
      </div>

      {/* صحنه اصلی با ابعاد هماهنگ برای چراغ و کارت */}
      <div className="relative z-10 w-full max-w-[820px] min-h-[680px] flex justify-center items-start pt-[215px] pb-10">
        {/* SVG چراغ قوس‌دار - کلاهک بالاتر آورده شده است */}
        <svg
          viewBox="0 0 820 680"
          preserveAspectRatio="xMidYMin meet"
          className="pointer-events-none absolute inset-0 h-full w-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="brassDome" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#5a451a" />
              <stop offset="45%" stopColor="#c5a14d" />
              <stop offset="80%" stopColor="#7a6024" />
              <stop offset="100%" stopColor="#3c2d10" />
            </linearGradient>

            <linearGradient id="baseGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7a7a82" />
              <stop offset="50%" stopColor="#d4d4dc" />
              <stop offset="100%" stopColor="#5c5c64" />
            </linearGradient>

            <linearGradient id="pinkBeam" x1="0.5" y1="0" x2="0.5" y2="1">
              <stop offset="0%" stopColor="#f472b6" stopOpacity="0.65" />
              <stop offset="35%" stopColor="#d946ef" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#ec4899" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* پایه چراغ */}
          <ellipse cx="135" cy="618" rx="56" ry="14" fill="#3a3a42" />
          <path
            d="M79 605 L79 618 A56 14 0 0 0 191 618 L191 605 Z"
            fill="url(#baseGrad)"
          />
          <ellipse cx="135" cy="605" rx="56" ry="13" fill="#e4e4ec" />

          {/* میله قوس‌دار بلندتر */}
          <path
            d="M135 605 C 135 165, 270 25, 515 55"
            stroke="#c8c8d2"
            strokeWidth="7"
            strokeLinecap="round"
          />

          {/* مخروط نور گل‌آبی */}
          <polygon
            points="455,126 605,126 785,660 275,660"
            fill="url(#pinkBeam)"
            className={`transition-opacity duration-700 ${
              isOn ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* دهانه داخلی کلاهک */}
          <ellipse
            cx="530"
            cy="124"
            rx="78"
            ry="14"
            fill={isOn ? "#e879f9" : "#18130a"}
            className="transition-all duration-500"
          />

          {/* درخشش لامپ */}
          {isOn && (
            <>
              <circle cx="530" cy="128" r="24" fill="#f472b6" opacity="0.65" />
              <circle cx="530" cy="128" r="10" fill="#ffffff" />
            </>
          )}

          {/* کلاهک طلایی چراغ */}
          <path
            d="M452 124 C 454 60, 606 60, 608 124 Z"
            fill="url(#brassDome)"
          />
        </svg>

        {/* زنجیر تعاملی - دقیقاً زیر لبه راست کلاهک و بالای کارت */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          title={isOn ? t("turnOff") : t("pullChain")}
          className="absolute top-[124px] left-[71%] z-30 flex flex-col items-center cursor-grab active:cursor-grabbing group"
          style={{
            transform: `translateY(${pullOffset}px)`,
            transition: isDraggingRef.current
              ? "none"
              : "transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)",
          }}
        >
          <div className="h-12 w-[2px] border-l-2 border-dotted border-amber-200/80" />
          <div className="h-4 w-4 rounded-full bg-gradient-to-br from-amber-100 via-amber-300 to-amber-600 shadow-[0_0_12px_rgba(251,191,36,0.75)] transition-transform group-hover:scale-125" />

          {!isOn && (
            <div className="pointer-events-none absolute left-7 top-10 flex items-center gap-2 whitespace-nowrap">
              <span className="h-[1px] w-4 bg-white/30" />
              <span className="text-[11px] tracking-[0.2em] text-white/60 uppercase animate-pulse">
                {t("pullChain")}
              </span>
            </div>
          )}
        </div>

        {/* کارت شیشه‌ای فرم - کاملاً زیر چراغ و زنجیر */}
        <div
          dir={locale === "fa" ? "rtl" : "ltr"}
          className={`relative z-20 md:ml-44 w-full max-w-[390px] rounded-3xl border border-pink-400/25 bg-[#1a0b22]/70 p-7 shadow-[0_0_60px_rgba(236,72,153,0.22)] backdrop-blur-xl transition-all duration-700 ${
            isOn
              ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
              : "opacity-0 translate-y-6 scale-95 pointer-events-none"
          }`}
        >
          <div className="mb-5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {title}
            </h1>
            <p className="mt-1 text-sm italic text-pink-300/80">{subtitle}</p>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}