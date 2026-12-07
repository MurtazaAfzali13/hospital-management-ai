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
  const [dragging, setDragging] = useState(false);
  const isDraggingRef = useRef(false);
  const startYRef = useRef(0);
  const didDragToggleRef = useRef(false);

  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    setDragging(true);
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
    setDragging(false);
    if (!didDragToggleRef.current) {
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
      className="relative flex min-h-[100dvh] w-full select-none items-center justify-center overflow-hidden bg-[#050308] px-4 py-10 text-white"
    >
      {/* دکمه تغییر زبان */}
      <button
        type="button"
        onClick={toggleLocale}
        className="fixed right-4 top-4 z-50 cursor-pointer rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-white/80 backdrop-blur-md transition hover:bg-white/15 hover:text-white"
      >
        {locale === "fa" ? "English" : "فارسی"}
      </button>

      {/* ستون اصلی: چراغ + نور + فرم */}
      <div className="relative z-10 w-full max-w-[390px] md:ml-[190px] md:pb-8">
        {/* ---------- نور و درخشش پس‌زمینه ---------- */}
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 top-0 transition-opacity duration-1000 ${
            isOn ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="absolute left-1/2 top-[20px] h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-fuchsia-600/25 blur-[110px] sm:h-[640px] sm:w-[640px]" />
          <div className="absolute left-1/2 top-[40px] h-[300px] w-[360px] -translate-x-1/2 rounded-full bg-pink-500/30 blur-[80px]" />

          <span className="absolute -left-6 top-[18%] h-3 w-3 animate-pulse rounded-full bg-pink-400/40 blur-[2px]" />
          <span className="absolute -right-4 top-[30%] h-4 w-4 animate-pulse rounded-full bg-fuchsia-400/35 blur-[3px]" />
          <span className="absolute left-[8%] top-[70%] h-2.5 w-2.5 animate-pulse rounded-full bg-pink-300/40 blur-[2px]" />
          <span className="absolute right-[6%] top-[82%] h-3.5 w-3.5 animate-pulse rounded-full bg-purple-400/35 blur-[3px]" />
          <span className="absolute left-[40%] -top-6 h-2 w-2 animate-pulse rounded-full bg-pink-200/40 blur-[1px]" />
        </div>

        {/* ---------- مخروط نور ---------- */}
        <div
          aria-hidden
          className={`pointer-events-none absolute left-1/2 top-[54px] -bottom-16 z-0 w-[min(680px,100vw)] -translate-x-1/2 blur-[14px] transition-opacity duration-1000 ${
            isOn ? "opacity-100" : "opacity-0"
          }`}
        >
          <div
            className="h-full w-full bg-gradient-to-b from-pink-400/60 via-fuchsia-500/20 to-transparent"
            style={{
              clipPath:
                "polygon(calc(50% - 72px) 0, calc(50% + 72px) 0, 100% 100%, 0 100%)",
            }}
          />
        </div>

        {/* ---------- میله + پایه (یک محفظه‌ی واحد؛ پایه ته محفظه است) ---------- */}
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 top-[18px] z-10 w-[380px]"
          style={{ left: "calc(50% - 440px)" }}
        >
          {/* پایه: بیضی سفید بالایی مرکزش 20px بالاتر از لبه پایین محفظه است */}
          <svg
            viewBox="0 0 112 34"
            className="absolute bottom-0 hidden h-[34px] w-[112px] md:block"
            style={{ left: "14px" }}
          >
            <defs>
              <linearGradient id="baseGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#7a7a82" />
                <stop offset="50%" stopColor="#d4d4dc" />
                <stop offset="100%" stopColor="#5c5c64" />
              </linearGradient>
            </defs>
            <ellipse cx="56" cy="22" rx="56" ry="12" fill="#3a3a42" />
            <path d="M0 14 L0 22 A56 12 0 0 0 112 22 L112 14 Z" fill="url(#baseGrad)" />
            <ellipse cx="56" cy="14" rx="56" ry="12" fill="#e4e4ec" />
          </svg>

          {/* میله: ته آن دقیقاً مرکز دایره سفید پایه (bottom-[20px]) و x=70 */}
          <svg
            viewBox="0 0 380 640"
            preserveAspectRatio="none"
            className="absolute left-0 top-0 bottom-[20px] h-[calc(100%-20px)] w-full overflow-visible"
            fill="none"
          >
            <defs>
              <linearGradient id="rodGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#9a9aa4" />
                <stop offset="50%" stopColor="#e2e2ea" />
                <stop offset="100%" stopColor="#8a8a94" />
              </linearGradient>
            </defs>
            <path
              d="M70 640 C 70 150, 170 -10, 378 2"
              stroke="url(#rodGrad)"
              strokeWidth="7"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>

        {/* ---------- کلاهک چراغ ---------- */}
        <div className="relative z-30 mx-auto h-[60px] w-[150px]">
          <svg viewBox="0 0 150 60" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
            <defs>
              <linearGradient id="brassDome" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#5a451a" />
                <stop offset="45%" stopColor="#d4ad55" />
                <stop offset="80%" stopColor="#7a6024" />
                <stop offset="100%" stopColor="#3c2d10" />
              </linearGradient>
              <radialGradient id="bulbGlow">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="35%" stopColor="#f9a8d4" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#ec4899" stopOpacity="0" />
              </radialGradient>
            </defs>

            <ellipse
              cx="75"
              cy="52"
              rx="75"
              ry="8"
              fill={isOn ? "#f0abfc" : "#18130a"}
              className="transition-all duration-500"
            />
            {isOn && <circle cx="75" cy="55" r="26" fill="url(#bulbGlow)" />}
            <path d="M0 52 C 2 -6, 148 -6, 150 52 Z" fill="url(#brassDome)" />
            <path
              d="M22 38 C 30 10, 70 2, 100 6"
              stroke="#fff"
              strokeOpacity="0.25"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>

          {/* نور زیر کلاهک */}
          <div
            aria-hidden
            className={`pointer-events-none absolute left-1/2 top-[50px] h-10 w-[180px] -translate-x-1/2 rounded-full bg-pink-300/70 blur-xl transition-opacity duration-700 ${
              isOn ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* زنجیر تعاملی */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            title={isOn ? t("turnOff") : t("pullChain")}
            className="group absolute left-[118px] top-[50px] z-40 -mx-3 flex cursor-grab touch-none flex-col items-center px-3 pb-3 active:cursor-grabbing"
            style={{
              transform: `translateY(${pullOffset}px)`,
              transition: dragging
                ? "none"
                : "transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)",
            }}
          >
            <div className="h-7 w-[2px] border-l-2 border-dotted border-amber-200/80" />
            <div className="h-4 w-4 rounded-full bg-gradient-to-br from-amber-100 via-amber-300 to-amber-600 shadow-[0_0_12px_rgba(251,191,36,0.75)] transition-transform group-hover:scale-125" />

            {!isOn && (
              <div className="pointer-events-none absolute left-9 top-6 flex items-center gap-2 whitespace-nowrap">
                <span className="h-px w-3 bg-white/30" />
                <span className="animate-pulse text-[10px] uppercase tracking-[0.15em] text-white/60 sm:text-[11px] sm:tracking-[0.2em]">
                  {t("pullChain")}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* ---------- کارت شیشه‌ای فرم ---------- */}
        <div
          dir={locale === "fa" ? "rtl" : "ltr"}
          className={`relative z-20 mt-11 w-full overflow-hidden rounded-3xl border border-pink-400/30 bg-[#1a0b22]/70 p-6 shadow-[0_0_70px_rgba(236,72,153,0.3)] backdrop-blur-xl transition-all duration-1000 sm:p-7 ${
            isOn
              ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
              : "pointer-events-none translate-y-6 scale-95 opacity-0"
          }`}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-10%,rgba(244,114,182,0.38),transparent_60%)]"
          />

          <div className="relative">
            <div className="mb-5">
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {title}
              </h1>
              <p className="mt-1 text-sm italic text-pink-300/80">{subtitle}</p>
            </div>

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}