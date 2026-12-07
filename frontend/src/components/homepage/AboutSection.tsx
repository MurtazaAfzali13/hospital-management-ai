"use client";

import { ArrowRight, Users, ShieldCheck, HeartPulse } from "lucide-react";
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
      "CareWell is a patient-focused healthcare provider committed to accessible, high-quality care.",
    stats: ["Happy Patients", "Years of Experience", "Patient Satisfaction"],
    images: ["/images/homepage/health-4.webp", "/images/homepage/health-5.webp"],
  },
  fa: {
    eye: "مراقبت بهتر",
    title: "رویکردی مدرن برای مراقبت صحی بهتر",
    sub: "تخصص طبی و توجه شخصی را کنار هم می‌آوریم تا مراقبت باکیفیت را در محیطی آرام ارائه کنیم.",
    cta: "بیشتر بدانید",
    trust:
      "شفاخانه کیرول متعهد به مراقبت باکیفیت، قابل دسترس و بیمارمحور است.",
    stats: ["بیماران راضی", "سال تجربه", "رضایت بیماران"],
    images: ["/images/homepage/health-4.webp", "/images/homepage/health-5.webp"],
  },
};

const icons = [Users, ShieldCheck, HeartPulse];
const values = ["50K+", "12+", "98%"];

export default function AboutSection({
  standalone = false,
}: {
  standalone?: boolean;
}) {
  const { language } = useLanguage();
  const t = data[language];

  return (
    <section className="bg-secondary px-6 py-16 lg:px-12 lg:py-20">
      <div className="mx-auto max-w-[1304px]">
        <div className="mb-9 grid gap-6 md:grid-cols-2">
          <div>
            <p className="mb-3 text-[10px] font-bold tracking-[0.12em] text-muted-foreground">
              — &nbsp; {t.eye}
            </p>
            {standalone ? (
              <h1 className="max-w-md text-4xl font-extrabold leading-tight">
                {t.title}
              </h1>
            ) : (
              <h2 className="max-w-md text-[36px] font-extrabold leading-tight">
                {t.title}
              </h2>
            )}
          </div>
          <div className="md:ps-12">
            <p className="max-w-md text-xs leading-6 text-muted-foreground">
              {t.sub}
            </p>
            <Link
              href="/about"
              className={`${buttonVariants({ variant: "default" })} mt-5 inline-flex h-10 items-center gap-2 px-6 text-xs`}
            >
              {t.cta}
              <ArrowRight className="size-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {t.images.map((src, i) => (
            <img
              key={src}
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
              className="aspect-[2.1] w-full rounded-3xl object-cover"
              loading="lazy"
            />
          ))}
        </div>

        <div className="mt-6 grid items-center gap-6 rounded-2xl bg-background px-7 py-8 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <p className="max-w-xs text-xs font-semibold leading-6">{t.trust}</p>
          {t.stats.map((label, i) => {
            const Icon = icons[i] ?? Users;
            return (
              <div key={label} className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-primary">
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="text-2xl font-extrabold" dir="ltr">
                    {values[i]}
                  </p>
                  <p className="mt-1 text-[9px] text-muted-foreground">
                    {label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}