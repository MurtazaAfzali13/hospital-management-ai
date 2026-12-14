"use client";

import React, { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/routing";
import { HospitalIllustrationPanel } from "./HospitalIllustrationPanel";

interface HospitalAuthLayoutProps {
  children: React.ReactNode;
  hospitalName?: string;
  hospitalTagline?: string;
  /** مسیر عکس دلخواه؛ اگر خالی باشد از /images/login/login.webp استفاده می‌شود */
  customImageUrl?: string;
}

type Mode = "login" | "register";

const W = 1000;
const H = 600;
const ROWS = 56;

/** افست‌های تصادفی اما نرم برای هر ردیف موج */
function generateRowOffsets(rows: number): number[] {
  const phaseA = Math.random() * Math.PI * 2;
  const phaseB = Math.random() * Math.PI * 2;

  const raw = Array.from(
    { length: rows },
    (_, r) =>
      0.5 +
      0.26 * Math.sin(r * 0.13 + phaseA) +
      0.24 * Math.sin(r * 0.055 + phaseB + 1.41)
  );

  const min = Math.min(...raw);
  const max = Math.max(...raw);
  const span = max - min || 1;
  return raw.map((v) => (v - min) / span);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** ساخت مسیر نرم SVG از روی نقاط محاسبه‌شده */
function buildSmoothWavePath(
  leftPoints: [number, number][],
  rightPoints: [number, number][]
): string {
  const traceCurve = (pts: [number, number][], moveToFirst: boolean) => {
    if (pts.length === 0) return "";
    let d = moveToFirst ? `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}` : "";
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      const midX = ((x0 + x1) / 2).toFixed(2);
      const midY = ((y0 + y1) / 2).toFixed(2);
      if (i === 0 && !moveToFirst) {
        d += ` L ${x0.toFixed(2)} ${y0.toFixed(2)}`;
      }
      d += ` Q ${x0.toFixed(2)} ${y0.toFixed(2)}, ${midX} ${midY}`;
    }
    const last = pts[pts.length - 1];
    d += ` L ${last[0].toFixed(2)} ${last[1].toFixed(2)}`;
    return d;
  };

  const rightDown = traceCurve(rightPoints, true);
  const leftUp = traceCurve([...leftPoints].reverse(), false);
  return `${rightDown} ${leftUp} Z`;
}

export function HospitalAuthLayout({
  children,
  hospitalName,
  hospitalTagline,
  customImageUrl,
}: HospitalAuthLayoutProps) {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const isRegister = pathname.includes("/register");
  const [visualMode, setVisualMode] = useState<Mode>(isRegister ? "register" : "login");
  const [contentVisible, setContentVisible] = useState(false);

  const wavePathRef = useRef<SVGPathElement | null>(null);
  const prevModeRef = useRef<Mode | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const targetMode: Mode = isRegister ? "register" : "login";
    const isInitial = prevModeRef.current === null;
    const fromMode = prevModeRef.current ?? targetMode;
    prevModeRef.current = targetMode;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const offsets = generateRowOffsets(ROWS);
    const duration = isInitial ? 950 : 1150;
    const startTime = performance.now();

    if (!isInitial) setContentVisible(false);

    const animate = (now: number) => {
      const rawT = Math.max(0, Math.min(1, (now - startTime) / duration));

      const leftPts: [number, number][] = [];
      const rightPts: [number, number][] = [];

      for (let i = 0; i < ROWS; i++) {
        const y = (i / (ROWS - 1)) * H;
        const rowDelay = offsets[i] * 0.24;
        const localT = Math.max(0, Math.min(1, (rawT - rowDelay) / (1 - 0.24)));
        const eased = easeInOutCubic(localT);

        // انحنای موجی پایه هنگام توقف روی هر سمت
        const restingWave = Math.sin((i / (ROWS - 1)) * Math.PI * 2.1 + 0.6) * 34;

        let leftX = 0;
        let rightX = W * 0.47;

        if (isInitial) {
          if (targetMode === "login") {
            rightX = -60 + eased * (W * 0.47 + 60) + restingWave * eased;
          } else {
            leftX = W + 60 - eased * (W * 0.47 + 60) + restingWave * eased;
            rightX = W;
          }
        } else if (fromMode === "login" && targetMode === "register") {
          // موج سفید کل کارت را می‌پوشاند، سپس سمت راست می‌ماند
          if (eased < 0.5) {
            const p = eased * 2;
            rightX = W * 0.47 + p * (W * 0.58) + restingWave * (1 - p);
          } else {
            const p = (eased - 0.5) * 2;
            leftX = p * (W * 0.53) + restingWave * p;
            rightX = W;
          }
        } else if (fromMode === "register" && targetMode === "login") {
          // موج سفید به چپ باز می‌شود، سپس سمت چپ می‌ماند
          if (eased < 0.5) {
            const p = eased * 2;
            leftX = W * 0.53 * (1 - p) + restingWave * (1 - p);
            rightX = W;
          } else {
            const p = (eased - 0.5) * 2;
            rightX = W - p * (W * 0.53) + restingWave * p;
          }
        }

        leftPts.push([leftX, y]);
        rightPts.push([rightX, y]);
      }

      wavePathRef.current?.setAttribute("d", buildSmoothWavePath(leftPts, rightPts));

      // محتوا در میانه‌ی حرکت موج ظاهر می‌شود
      if (rawT >= 0.55) {
        setVisualMode(targetMode);
        setContentVisible(true);
      }

      if (rawT < 1) rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isRegister]);

  const isFa = locale === "fa";

  const toggleLocale = () => {
    router.replace(pathname, { locale: isFa ? "en" : "fa" });
  };

  const panel = (
    <HospitalIllustrationPanel
      visible={contentVisible}
      hospitalName={hospitalName || (isFa ? "شفاخانه تخصصی وطن" : "Watan Medical Center")}
      hospitalTagline={
        hospitalTagline ||
        (isFa ? "سیستم جامع مدیریت شفاخانه" : "Smart Hospital Management System")
      }
      customImageUrl={customImageUrl}
      locale={locale}
    />
  );

  const form = (mode: Mode) => (
    <div
      dir={isFa ? "rtl" : "ltr"}
      className={`auth-stagger mx-auto w-full max-w-[340px] transition-all duration-500 ${
        contentVisible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
      }`}
    >
      <div className="mb-5">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {t(mode === "login" ? "loginTitle" : "registerTitle")}
        </h1>
        <p className="mt-1 text-xs text-emerald-100/70">
          {t(mode === "login" ? "loginSubtitle" : "registerSubtitle")}
        </p>
      </div>
      {children}
    </div>
  );

  return (
    <div
      dir="ltr"
      className="relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#8eb0a0] via-[#a3c2b3] to-[#7c9e8e] p-4 sm:p-6"
    >
      {/* دکمه تغییر زبان */}
      <button
        type="button"
        onClick={toggleLocale}
        className="fixed right-5 top-5 z-50 cursor-pointer rounded-full border border-[#1a3a2f]/20 bg-white/80 px-4 py-1.5 text-xs font-semibold text-[#18382d] shadow-md backdrop-blur-md transition hover:bg-white"
      >
        {isFa ? "English" : "فارسی"}
      </button>

      {/* کارت اصلی لاگین / ثبت‌نام */}
      <div className="relative grid w-full max-w-[960px] min-h-[560px] grid-cols-1 overflow-hidden rounded-[28px] border border-white/30 bg-[#1a3b30] shadow-[0_30px_75px_rgba(12,35,27,0.35)] md:grid-cols-2">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-emerald-400/15 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-teal-300/10 blur-3xl"
        />

        {/* موج سفید متحرک */}
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full md:block"
        >
          <defs>
            <linearGradient id="wavePanelGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="60%" stopColor="#f4faf7" />
              <stop offset="100%" stopColor="#e6f2ed" />
            </linearGradient>
          </defs>
          <path ref={wavePathRef} fill="url(#wavePanelGrad)" />
        </svg>

        {/* ستون چپ */}
        <div className="relative z-20 flex flex-col justify-center p-7 sm:p-10">
          {visualMode === "login" ? panel : form("register")}
        </div>

        {/* ستون راست */}
        <div className="relative z-20 flex flex-col justify-center p-7 sm:p-10">
          {visualMode === "login" ? form("login") : panel}
        </div>
      </div>
    </div>
  );
}
