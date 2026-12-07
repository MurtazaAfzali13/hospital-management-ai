"use client";

import { Plus, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import { useLanguage } from "../layout/LanguageContext";

const data = {
  en: {
    brand: "CareWell",
    tag: "Healthcare, with heart.",
    desc: "Compassionate care. Trusted expertise. A healthier tomorrow for you and your family.",
    headings: ["Quick Links", "Our Services", "Support", "Contact Us"],
    links: [
      ["About Us", "Our Doctors", "Health Plans", "Contact"],
      ["Primary Care", "Specialist Care", "Diagnostics", "Family Healthcare"],
      ["Patient Information", "Appointments", "Health Plans", "Get in Touch"],
    ],
    contact: "Connect with our care team",
    copyright: "© 2026 CareWell. All rights reserved.",
    privacy: "Patient care, with respect.",
  },
  fa: {
    brand: "شفاخانه کیرول",
    tag: "مراقبت صحی، از دل.",
    desc: "مراقبت مهربانانه و تخصص قابل اعتماد برای فردایی سالم‌تر برای شما و خانواده‌تان.",
    headings: ["پیوندهای سریع", "خدمات ما", "پشتیبانی", "تماس با ما"],
    links: [
      ["درباره ما", "داکتران ما", "برنامه‌های صحی", "تماس"],
      ["مراقبت اولیه", "مراقبت تخصصی", "تشخیص", "صحت خانواده"],
      ["اطلاعات بیماران", "نوبت‌ها", "برنامه‌های صحی", "تماس"],
    ],
    contact: "با تیم مراقبت ما در تماس باشید",
    copyright: "© ۲۰۲۶ شفاخانه کیرول. تمامی حقوق محفوظ است.",
    privacy: "مراقبت از بیماران، با احترام.",
  },
};

const hrefs = [
  ["/about", "/doctors", "/health-plans", "/contact"],
  ["/services", "/services", "/services", "/services"],
  ["/contact", "/contact", "/health-plans", "/contact"],
];

export default function Footer() {
  const { language } = useLanguage();
  const t = data[language];

  return (
    <footer className="bg-background px-6 pt-14 lg:px-12">
      <div className="mx-auto max-w-[1304px]">
        <div className="grid gap-8 pb-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
                <Plus strokeWidth={4} />
              </span>
              <span>
                <strong className="text-xl">{t.brand}</strong>
                <span className="block text-[8px] text-muted-foreground">
                  {t.tag}
                </span>
              </span>
            </Link>
            <p className="mt-4 max-w-[220px] text-[11px] leading-6 text-muted-foreground">
              {t.desc}
            </p>
            <div className="mt-5 flex gap-3">
              {["Instagram", "Facebook", "LinkedIn"].map((name, i) => (
                <Link
                  key={name}
                  href="/contact"
                  aria-label={name}
                  className="grid size-8 place-items-center rounded-full border border-border text-muted-foreground hover:text-primary"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="size-3.5"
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

          {t.links.map((list, i) => (
            <div key={i}>
              <h3 className="mb-5 text-xs font-bold">{t.headings[i]}</h3>
              <ul className="space-y-3">
                {list.map((label, j) => (
                  <li key={label}>
                    <Link
                      href={hrefs[i]?.[j] ?? "/contact"}
                      className="text-[11px] text-muted-foreground hover:text-primary"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h3 className="mb-5 text-xs font-bold">{t.headings[3]}</h3>
            <Link
              href="/contact"
              className="flex items-center gap-2 text-[11px] leading-6 text-muted-foreground hover:text-primary"
            >
              {t.contact}
              <ArrowUpRight className="size-4 shrink-0 rtl:-scale-x-100" />
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap justify-between gap-3 border-t border-border py-6 text-[10px] text-muted-foreground">
          <p>{t.copyright}</p>
          <p>{t.privacy}</p>
        </div>
      </div>
    </footer>
  );
}