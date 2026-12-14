"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Users,
  ShieldCheck,
  HeartPulse,
  BadgeCheck,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/routing";
import { useLanguage } from "../layout/LanguageContext";

const data = {
  en: {
    eye: "A BETTER KIND OF CARE",
    title: "A Modern Approach to Better Healthcare",
    sub: "We combine medical expertise with a personal touch — delivering thoughtful, high-quality care in a welcoming environment.",
    cta: "Learn More",
    trust:
      "Watan Hospital is a patient-focused healthcare provider committed to accessible, high-quality care.",
    stats: ["Happy Patients", "Years of Experience", "Patient Satisfaction"],
    images: ["/images/homepage/health-4.webp", "/images/homepage/health-5.webp"],
  },
  fa: {
    eye: "مراقبت بهتر",
    title: "رویکردی مدرن برای مراقبت صحی بهتر",
    sub: "تخصص طبی و توجه شخصی را کنار هم می‌آوریم تا مراقبت باکیفیت را در محیطی آرام ارائه کنیم.",
    cta: "بیشتر بدانید",
    trust:
      "شفاخانه وطن متعهد به مراقبت باکیفیت، قابل دسترس و بیمارمحور است.",
    stats: ["بیماران راضی", "سال تجربه", "رضایت بیماران"],
    images: ["/images/homepage/health-4.webp", "/images/homepage/health-5.webp"],
  },
};

const icons = [Users, ShieldCheck, HeartPulse];
const values = ["50K+", "12+", "98%"];

/** «50K+» → { num: 50, suffix: "K+" } */
function parseValue(v: string) {
  const match = v.match(/^(\d+)(.*)$/);
  return { num: match ? Number(match[1]) : 0, suffix: match ? match[2] : v };
}

/** شمارنده‌ی انیمیشنی: وقتی کارت وارد دید شد از ۰ تا مقدار نهایی می‌شمارد */
function CountUp({ value }: { value: string }) {
  const { num, suffix } = parseValue(value);
  const ref = useRef<HTMLSpanElement>(null);
  const [current, setCurrent] = useState(0);
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setCurrent(num);
      return;
    }

    let raf = 0;
    const run = () => {
      const duration = 1600;
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        setCurrent(Math.round(num * eased));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !startedRef.current) {
          startedRef.current = true;
          run();
          observer.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [num]);

  return (
    <span ref={ref}>
      {current}
      {suffix}
    </span>
  );
}

export default function AboutSection({
  standalone = false,
}: {
  standalone?: boolean;
}) {
  const { language } = useLanguage();
  const t = data[language];

  const titleClass =
    "max-w-md font-extrabold leading-[1.15] tracking-tight " +
    (standalone ? "text-4xl sm:text-5xl" : "text-[36px] sm:text-[44px]");

  const titleContent = (
    <>
      <span className="bg-gradient-to-br from-foreground via-foreground to-primary bg-clip-text text-transparent">
        {t.title}
      </span>
    </>
  );

  return (
    <section className="relative isolate overflow-hidden bg-secondary px-6 py-16 lg:px-12 lg:py-24">
      <style>{`
        @keyframes about-in {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes about-float {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-8px); }
        }
        .about-in    { animation: about-in 0.8s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .about-float { animation: about-float 5s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .about-in, .about-float { animation: none; }
        }
      `}</style>

      {/* پس‌زمینه: شبکه‌ی نقطه‌ای و هاله‌های نور */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.5] [background-image:radial-gradient(hsl(var(--primary)/0.18)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 end-[6%] -z-10 size-[420px] rounded-full bg-primary/15 blur-[120px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 start-[4%] -z-10 size-[440px] rounded-full bg-primary/10 blur-[130px]"
      />

      <div className="mx-auto max-w-[1304px]">
        {/* سربرگ */}
        <div className="mb-10 grid gap-8 md:grid-cols-2 md:items-end">
          <div className="about-in">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1.5 text-[10px] font-bold tracking-[0.14em] text-primary">
              <span className="size-1.5 animate-pulse rounded-full bg-primary" />
              {t.eye}
            </p>
            {standalone ? (
              <h1 className={titleClass}>{titleContent}</h1>
            ) : (
              <h2 className={titleClass}>{titleContent}</h2>
            )}
          </div>

          <div className="about-in md:ps-12" style={{ animationDelay: "120ms" }}>
            <p className="max-w-md border-s-2 border-primary/40 ps-4 text-xs leading-6 text-muted-foreground sm:text-sm sm:leading-7">
              {t.sub}
            </p>
            <Link
              href="/about"
              className={`${buttonVariants({ variant: "default" })} group relative mt-6 inline-flex h-11 items-center gap-2 overflow-hidden rounded-full px-7 text-xs font-semibold shadow-[0_12px_26px_-8px] shadow-primary/60 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-8px] hover:shadow-primary/70`}
            >
              {/* درخشش عبوری */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/25 transition-all duration-700 group-hover:left-[150%]"
              />
              <span className="relative">{t.cta}</span>
              <ArrowRight className="relative size-4 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </Link>
          </div>
        </div>

        {/* تصاویر */}
        <div className="grid gap-5 sm:grid-cols-2">
          {t.images.map((src, i) => (
            <div
              key={src}
              className={`about-in group relative overflow-hidden rounded-3xl border border-white/40 shadow-[0_24px_50px_-24px] shadow-primary/40 ${
                i === 1 ? "sm:mt-10" : ""
              }`}
              style={{ animationDelay: `${200 + i * 140}ms` }}
            >
              <img
                src={src}
                alt={
                  i === 0
                    ? language === "en"
                      ? "Personal care from our medical team"
                      : "مراقبت شخصی تیم طبی"
                    : language === "en"
                      ? "A bright modern CareWell patient room"
                      : "اتاق مدرن بیماران"
                }
                className="aspect-[2.1] w-full object-cover transition-transform duration-700 group-hover:scale-110"
                loading="lazy"
              />
              {/* لایه‌ی رنگی ملایم */}
              <div className="absolute inset-0 bg-gradient-to-t from-primary/35 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100" />
              <div className="absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/20" />

              {/* نشان شیشه‌ای شناور */}
              <span
                className={`about-float absolute bottom-4 grid size-12 place-items-center rounded-2xl border border-white/40 bg-white/20 text-white shadow-lg backdrop-blur-md ${
                  i === 0 ? "end-4" : "start-4"
                }`}
                style={{ animationDelay: `${i * 0.8}s` }}
              >
                {i === 0 ? (
                  <HeartPulse className="size-5" />
                ) : (
                  <BadgeCheck className="size-5" />
                )}
              </span>
            </div>
          ))}
        </div>

        {/* کارت اعتماد و آمار */}
        <div className="about-in relative mt-8 rounded-3xl bg-gradient-to-r from-primary/60 via-primary/10 to-primary/60 p-[1.5px] shadow-[0_24px_50px_-24px] shadow-primary/40 sm:mt-10"
          style={{ animationDelay: "500ms" }}
        >
          <div className="grid items-center gap-6 rounded-[calc(1.5rem-1px)] bg-background/95 px-7 py-8 backdrop-blur-xl md:grid-cols-[1.3fr_1fr_1fr_1fr]">
            <p className="flex max-w-xs items-start gap-3 text-xs font-semibold leading-6">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
              <span>{t.trust}</span>
            </p>

            {t.stats.map((label, i) => {
              const Icon = icons[i] ?? Users;
              return (
                <div
                  key={label}
                  className="group flex items-center gap-3 md:border-s md:border-border/70 md:ps-6"
                >
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15 transition-all duration-500 group-hover:rotate-6 group-hover:scale-110 group-hover:bg-gradient-to-br group-hover:from-primary group-hover:to-primary/70 group-hover:text-primary-foreground group-hover:shadow-[0_10px_22px_-6px] group-hover:shadow-primary/60">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <p
                      className="bg-gradient-to-br from-foreground to-primary bg-clip-text text-3xl font-extrabold tabular-nums text-transparent"
                      dir="ltr"
                    >
                      <CountUp value={values[i]} />
                    </p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}