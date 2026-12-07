"use client";

import { Plus, ArrowUpRight, ArrowRight, ArrowUp } from "lucide-react";
import { Link, useRouter } from "@/i18n/routing";
import { useLanguage } from "../layout/LanguageContext";
import { useAuth } from "../layout/AuthContext";

const data = {
  en: {
    brand: "CareWell",
    tag: "Healthcare, with heart.",
    desc: "Compassionate care. Trusted expertise. A healthier tomorrow for you and your family.",
    ctaEyebrow: "YOUR HEALTH, OUR PRIORITY",
    ctaTitle: "Ready to take the next step toward better health?",
    ctaSub: "Book your appointment in a few clicks and let our care team take it from there.",
    ctaButton: "Book an Appointment",
    headings: ["Quick Links", "Our Services", "Support", "Contact Us"],
    links: [
      ["About Us", "Our Doctors", "Health Plans", "Contact"],
      ["Primary Care", "Specialist Care", "Diagnostics", "Family Healthcare"],
      ["Patient Information", "Appointments", "Health Plans", "Get in Touch"],
    ],
    contact: "Connect with our care team",
    copyright: "© 2026 CareWell. All rights reserved.",
    privacy: "Patient care, with respect.",
    top: "Back to top",
  },
  fa: {
    brand: "شفاخانه کیرول",
    tag: "مراقبت صحی، از دل.",
    desc: "مراقبت مهربانانه و تخصص قابل اعتماد برای فردایی سالم‌تر برای شما و خانواده‌تان.",
    ctaEyebrow: "صحت شما، اولویت ماست",
    ctaTitle: "آماده‌اید قدم بعدی را برای صحت بهتر بردارید؟",
    ctaSub: "با چند کلیک نوبت بگیرید و بقیه را به تیم مراقبت ما بسپارید.",
    ctaButton: "رزرو نوبت",
    headings: ["پیوندهای سریع", "خدمات ما", "پشتیبانی", "تماس با ما"],
    links: [
      ["درباره ما", "داکتران ما", "برنامه‌های صحی", "تماس"],
      ["مراقبت اولیه", "مراقبت تخصصی", "تشخیص", "صحت خانواده"],
      ["اطلاعات بیماران", "نوبت‌ها", "برنامه‌های صحی", "تماس"],
    ],
    contact: "با تیم مراقبت ما در تماس باشید",
    copyright: "© ۲۰۲۶ شفاخانه کیرول. تمامی حقوق محفوظ است.",
    privacy: "مراقبت از بیماران، با احترام.",
    top: "بازگشت به بالا",
  },
};

const hrefs = [
  ["/about", "/doctors", "/health-plans", "/contact"],
  ["/services", "/services", "/services", "/services"],
  ["/contact", "/contact", "/health-plans", "/contact"],
];

export default function Footer() {
  const { language } = useLanguage();
  const router = useRouter();
  const { isLoggedIn, isLoading } = useAuth();
  const t = data[language];

  // رزرو نوبت: لاگین‌کرده ← داشبورد مریض، لاگین‌نکرده ← صفحه ورود
  const handleBook = () =>
    router.push(isLoggedIn ? "/dashboard/patient" : "/login");

  const scrollTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="relative isolate overflow-hidden bg-secondary/40 px-6 pt-16 lg:px-12 lg:pt-24">
      <style>{`
        @keyframes ft-drift {
          0%, 100% { transform: translate(0, 0); }
          50%      { transform: translate(22px, -16px); }
        }
        .ft-drift { animation: ft-drift 10s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .ft-drift { animation: none; }
        }
      `}</style>

      {/* خط نور گرادیانی بالای فوتر */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-70"
      />

      {/* هاله‌های نور پس‌زمینه */}
      <div
        aria-hidden
        className="ft-drift pointer-events-none absolute -top-24 start-[6%] -z-10 size-[380px] rounded-full bg-primary/15 blur-[120px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 end-[4%] -z-10 size-[460px] rounded-full bg-primary/10 blur-[140px]"
      />

      <div className="relative mx-auto max-w-[1304px]">
        {/* بنر دعوت به رزرو */}
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-[linear-gradient(115deg,#1646b0_0%,#2f86e0_55%,#63c3f7_100%)] px-6 py-10 text-white shadow-[0_30px_60px_-28px_rgba(22,70,176,0.7)] sm:px-10 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:px-14 lg:py-12">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 opacity-[0.18] [background-image:radial-gradient(rgba(255,255,255,0.9)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -top-20 end-0 -z-10 size-72 rounded-full bg-white/25 blur-3xl"
          />

          <div className="max-w-xl">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-[10px] font-bold tracking-[0.14em] backdrop-blur-md">
              <span className="size-1.5 animate-pulse rounded-full bg-white" />
              {t.ctaEyebrow}
            </p>
            <h2 className="text-2xl font-extrabold leading-[1.25] tracking-tight sm:text-[32px]">
              {t.ctaTitle}
            </h2>
            <p className="mt-3 text-xs leading-6 text-white/85 sm:text-sm sm:leading-7">
              {t.ctaSub}
            </p>
          </div>

          <button
            type="button"
            disabled={isLoading}
            onClick={handleBook}
            className="group relative mt-7 inline-flex h-12 w-fit shrink-0 cursor-pointer items-center gap-5 overflow-hidden rounded-full bg-white ps-6 pe-1.5 text-xs font-bold text-slate-900 shadow-[0_14px_30px_-10px_rgba(8,30,100,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-10px_rgba(8,30,100,0.7)] disabled:cursor-wait disabled:opacity-70 lg:mt-0"
          >
            {/* درخشش عبوری */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-blue-200/60 transition-all duration-700 group-hover:left-[150%]"
            />
            <span className="relative">{t.ctaButton}</span>
            <span className="relative grid size-9 place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
              <ArrowRight className="size-4 rtl:rotate-180" />
            </span>
          </button>
        </div>

        {/* بدنه اصلی فوتر */}
        <div className="grid gap-10 pb-14 pt-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.2fr] lg:gap-8 lg:pt-20">
          {/* برند */}
          <div>
            <Link href="/" className="group flex items-center gap-2.5">
              <span className="relative grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-[0_8px_20px_-6px] shadow-primary/60 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105">
                <Plus strokeWidth={4} className="size-6" />
                <span className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/25" />
              </span>
              <span>
                <strong className="block text-xl font-extrabold tracking-tight">
                  {t.brand}
                </strong>
                <span className="block text-[9px] font-medium text-muted-foreground">
                  {t.tag}
                </span>
              </span>
            </Link>

            <p className="mt-5 max-w-[260px] text-xs leading-6 text-muted-foreground">
              {t.desc}
            </p>

            <div className="mt-6 flex gap-2.5">
              {["Instagram", "Facebook", "LinkedIn"].map((name, i) => (
                <Link
                  key={name}
                  href="/contact"
                  aria-label={name}
                  className="group grid size-10 place-items-center rounded-full border border-border bg-background/70 text-muted-foreground shadow-sm backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:bg-primary hover:text-primary-foreground hover:shadow-[0_10px_20px_-8px] hover:shadow-primary/70"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="size-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    {i === 0 ? (
                      <>
                        <rect x="3" y="3" width="18" height="18" rx="5" />
                        <circle cx="12" cy="12" r="4" />
                        <circle cx="17.5" cy="6.5" r=".7" />
                      </>
                    ) : i === 1 ? (
                      <path d="M14 22V12h3l1-4h-4V6c0-1 1-2 3-2h1V1h-3c-4 0-5 2-5 5v2H7v4h3v10" />
                    ) : (
                      <path d="M5 9v12M5 3v2M10 21V9h4v2c3-4 7-2 7 3v7M14 11v10" />
                    )}
                  </svg>
                </Link>
              ))}
            </div>
          </div>

          {/* ستون‌های لینک */}
          {t.links.map((list, i) => (
            <div key={i}>
              <h3 className="mb-6 inline-flex flex-col gap-2 text-xs font-bold">
                {t.headings[i]}
                <span
                  aria-hidden
                  className="h-[3px] w-7 rounded-full bg-primary"
                />
              </h3>
              <ul className="space-y-3.5">
                {list.map((label, j) => (
                  <li key={label}>
                    <Link
                      href={hrefs[i]?.[j] ?? "/contact"}
                      className="group inline-flex items-center gap-2 text-xs text-muted-foreground transition-all duration-300 hover:text-primary"
                    >
                      <span
                        aria-hidden
                        className="h-[2px] w-0 rounded-full bg-primary transition-all duration-300 group-hover:w-3"
                      />
                      <span className="transition-transform duration-300 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
                        {label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* تماس با ما */}
          <div>
            <h3 className="mb-6 inline-flex flex-col gap-2 text-xs font-bold">
              {t.headings[3]}
              <span
                aria-hidden
                className="h-[3px] w-7 rounded-full bg-primary"
              />
            </h3>
            <Link
              href="/contact"
              className="group relative flex items-center justify-between gap-3 overflow-hidden rounded-2xl border border-border/80 bg-background/70 p-4 text-xs leading-6 text-muted-foreground shadow-sm backdrop-blur transition-all duration-500 hover:-translate-y-1 hover:border-primary hover:text-primary hover:shadow-[0_18px_36px_-16px] hover:shadow-primary/60"
            >
              <span>{t.contact}</span>
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary transition-all duration-500 group-hover:rotate-45 group-hover:bg-primary group-hover:text-primary-foreground rtl:group-hover:-rotate-45">
                <ArrowUpRight className="size-4 rtl:-scale-x-100" />
              </span>
            </Link>
          </div>
        </div>

        {/* نوار پایین */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-border/80 py-6 text-[11px] text-muted-foreground">
          <p>{t.copyright}</p>
          <p className="order-3 w-full sm:order-none sm:w-auto">{t.privacy}</p>
          <button
            type="button"
            onClick={scrollTop}
            aria-label={t.top}
            className="group inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-background/70 py-1 ps-4 pe-1 text-[11px] font-semibold transition-all duration-300 hover:border-primary hover:text-primary"
          >
            <span>{t.top}</span>
            <span className="grid size-7 place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 group-hover:-translate-y-0.5">
              <ArrowUp className="size-4" />
            </span>
          </button>
        </div>
      </div>

      {/* نام برند بزرگ و محو در پس‌زمینه */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -bottom-6 -z-10 select-none text-center text-[clamp(80px,18vw,260px)] font-black leading-none tracking-tighter text-primary/[0.06]"
      >
        {t.brand}
      </span>
    </footer>
  );
}