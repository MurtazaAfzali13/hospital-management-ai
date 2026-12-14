"use client";

import React, { useRef } from "react";

interface Props {
  visible: boolean;
  hospitalName: string;
  hospitalTagline: string;
  locale: string;
  customImageUrl?: string;
  // برای سازگاری با Layout فعلی (دیگر استفاده نمی‌شوند)
  activeDept?: "surgery" | "icu" | "lab";
  setActiveDept?: (d: "surgery" | "icu" | "lab") => void;
}

const DEFAULT_IMAGE = "/images/login/login.webp";

// ذرات «+» که آرام بالا می‌روند: [موقعیت افقی %, اندازه px, مدت s, تأخیر s]
const PARTICLES = [
  [6, 14, 9, 0],
  [18, 9, 11, 3],
  [34, 11, 13, 6],
  [63, 8, 10, 1.5],
  [79, 13, 12, 4.5],
  [92, 10, 9.5, 7],
];

export function HospitalIllustrationPanel({
  visible,
  hospitalName,
  hospitalTagline,
  locale,
  customImageUrl,
}: Props) {
  const isFa = locale === "fa";
  const stageRef = useRef<HTMLDivElement>(null);

  // چرخش سه‌بعدی ملایم همراه با ماوس
  const tilt = (e: React.PointerEvent) => {
    const el = stageRef.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-y * 12).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * 12).toFixed(2)}deg`);
  };

  const resetTilt = () => {
    stageRef.current?.style.setProperty("--rx", "0deg");
    stageRef.current?.style.setProperty("--ry", "0deg");
  };

  return (
    <div
      className={`hv hidden h-full flex-col justify-between gap-4 transition-opacity duration-500 md:flex ${
        visible ? "hv-on opacity-100" : "opacity-0"
      }`}
    >
      <style>{css}</style>

      <div dir={isFa ? "rtl" : "ltr"} className="flex items-center gap-2.5 text-[#17392e]">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1a3b30] text-white shadow-md">
          <svg viewBox="0 0 24 24" className="hv-beat h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.6">
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
        </div>
        <div>
          <div className="text-sm font-bold leading-tight">{hospitalName}</div>
          <div className="text-[11px] font-medium text-[#4c7265]">{hospitalTagline}</div>
        </div>
      </div>

      <div
        ref={stageRef}
        onPointerMove={tilt}
        onPointerLeave={resetTilt}
        className="hv-stage relative mx-auto aspect-square w-full max-w-[340px]"
      >
        {PARTICLES.map(([left, size, dur, delay], i) => (
          <span
            key={i}
            aria-hidden
            className="hv-plus"
            style={{ left: `${left}%`, fontSize: size * 1.4, animationDuration: `${dur}s`, animationDelay: `${delay}s` }}
          >
            +
          </span>
        ))}

        <div className="hv-tilt absolute inset-0">
          {/* هاله و حلقه‌های چرخان */}
          <div aria-hidden className="hv-halo absolute inset-[4%] rounded-full" />
          <div aria-hidden className="hv-ring absolute inset-[3%] rounded-full border-[1.5px] border-dashed border-[#1a3b30]/25" />
          <div aria-hidden className="hv-orbit absolute inset-[3%]">
            <span className="absolute -top-1.5 left-1/2 h-3 w-3 rounded-full bg-emerald-500 shadow-[0_0_14px_4px_rgba(16,185,129,.45)]" />
            <span className="absolute -bottom-1 left-1/2 h-2 w-2 rounded-full bg-[#1a3b30]" />
          </div>

          {/* عکس داخل دایره */}
          <div className="hv-reveal absolute inset-[10%] overflow-hidden rounded-full border-[6px] border-white bg-[#dff0e9] shadow-[0_24px_50px_rgba(20,60,46,.28)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={customImageUrl ?? DEFAULT_IMAGE}
              alt={hospitalName}
              className="hv-img h-full w-full object-cover"
            />
            <div aria-hidden className="hv-shine absolute inset-0" />
          </div>

          {/* خط ضربان قلب روی لبهٔ پایین دایره */}
          <svg aria-hidden viewBox="0 0 300 60" className="absolute inset-x-0 bottom-[9%] w-full overflow-visible" fill="none">
            <path
              className="hv-ecg"
              pathLength={100}
              d="M0 32H82L94 32L104 14L116 52L130 4L142 42L150 32H196L206 22L216 32H300"
              stroke="#10b981"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* کارت‌های شناور */}
          <Badge className="right-0 top-[10%]" delay={0.55}>
            <svg viewBox="0 0 24 24" className="hv-beat h-4 w-4 fill-rose-500">
              <path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" />
            </svg>
            <span dir="ltr">78 BPM</span>
          </Badge>
          <Badge className="left-0 top-[46%]" delay={0.75}>
            <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,.2)]" />
            {isFa ? "خدمات ۲۴ ساعته" : "Open 24/7"}
          </Badge>
          <Badge className="bottom-[2%] right-[8%]" delay={0.95}>
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="#0f766e" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3zM8.5 12l2.5 2.5 4.5-5" />
            </svg>
            {isFa ? "مراقبت مطمئن" : "Trusted care"}
          </Badge>
        </div>
      </div>

      <p dir={isFa ? "rtl" : "ltr"} className="text-center text-xs font-medium text-[#3f6658]">
        {isFa ? "سلامت شما، اولویت ماست" : "Your health comes first"}
      </p>
    </div>
  );
}

function Badge({
  className,
  delay,
  children,
}: {
  className: string;
  delay: number;
  children: React.ReactNode;
}) {
  return (
    <div className={`hv-badge absolute ${className}`} style={{ animationDelay: `${delay}s` }}>
      <div
        className="hv-float flex items-center gap-2 whitespace-nowrap rounded-2xl border border-emerald-900/10 bg-white/90 px-3 py-2 text-[11px] font-bold text-[#17392e] shadow-lg backdrop-blur"
        style={{ animationDelay: `-${delay * 3}s` }}
      >
        {children}
      </div>
    </div>
  );
}

const css = `
.hv-stage { perspective: 900px; }
.hv-tilt { transform: rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)); transition: transform .35s ease-out; }
.hv-halo { background: radial-gradient(circle, #bfe6d6 0%, #e3f4ed 55%, transparent 72%); animation: hv-breathe 5s ease-in-out infinite; }
.hv-ring { animation: hv-spin 40s linear infinite; }
.hv-orbit { animation: hv-spin 12s linear infinite; }
.hv-on .hv-reveal { animation: hv-reveal 1.1s cubic-bezier(.2,.8,.2,1) both; }
.hv-on .hv-img { animation: hv-kenburns 14s ease-in-out infinite alternate; }
.hv-shine { background: linear-gradient(115deg, transparent 40%, rgba(255,255,255,.55) 50%, transparent 60%); transform: translateX(-120%); animation: hv-shine 6s ease-in-out 1.4s infinite; }
.hv-ecg { stroke-dasharray: 30 70; animation: hv-ecg 3s linear infinite; filter: drop-shadow(0 0 5px rgba(16,185,129,.8)); }
.hv-badge { opacity: 0; }
.hv-on .hv-badge { animation: hv-pop .6s cubic-bezier(.34,1.56,.64,1) forwards; }
.hv-float { animation: hv-float 4.5s ease-in-out infinite; }
.hv-beat { animation: hv-beat 1.2s ease-in-out infinite; }
.hv-plus { position: absolute; bottom: 0; color: #10b981; font-weight: 700; opacity: 0; pointer-events: none; animation: hv-rise linear infinite; }

/* ورود پله‌ای فیلدهای فرم */
.auth-stagger form > * { animation: hv-field .6s cubic-bezier(.2,.8,.2,1) both; }
.auth-stagger form > :nth-child(2) { animation-delay: .08s; }
.auth-stagger form > :nth-child(3) { animation-delay: .16s; }
.auth-stagger form > :nth-child(4) { animation-delay: .24s; }
.auth-stagger form > :nth-child(5) { animation-delay: .32s; }
.auth-stagger form > :nth-child(n+6) { animation-delay: .4s; }

@keyframes hv-reveal { from { clip-path: circle(0% at 50% 50%); transform: scale(.7) rotate(-8deg); } to { clip-path: circle(75% at 50% 50%); transform: none; } }
@keyframes hv-kenburns { from { transform: scale(1); } to { transform: scale(1.09); } }
@keyframes hv-shine { 0% { transform: translateX(-120%); } 30%, 100% { transform: translateX(120%); } }
@keyframes hv-breathe { 50% { transform: scale(1.08); opacity: .75; } }
@keyframes hv-spin { to { transform: rotate(360deg); } }
@keyframes hv-ecg { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } }
@keyframes hv-pop { from { opacity: 0; transform: scale(.4) translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes hv-float { 50% { transform: translateY(-8px); } }
@keyframes hv-beat { 15%, 45% { transform: scale(1.25); } 30% { transform: scale(1); } }
@keyframes hv-rise { 0% { transform: translateY(0) rotate(0); opacity: 0; } 20%, 70% { opacity: .45; } 100% { transform: translateY(-320px) rotate(180deg); opacity: 0; } }
@keyframes hv-field { from { opacity: 0; transform: translateX(18px); filter: blur(4px); } }

@media (prefers-reduced-motion: reduce) {
  .hv *, .auth-stagger form > * { animation: none !important; transition: none !important; }
  .hv .hv-badge { opacity: 1; }
  .hv .hv-plus { display: none; }
}
`;
