"use client";

import {
  Users,
  Clock,
  HeartPulse,
  Microscope,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "../layout/LanguageContext";
import { useBooking } from "../layout/BookingContext";

const data = {
  en: {
    eye: "WHY CHOOSE CAREWELL",
    title: "Care You Can Trust",
    items: [
      "Experienced Medical Team",
      "Convenient & Timely Care",
      "Patient-Centered Approach",
      "Modern Facilities & Technology",
    ],
    desc: [
      "Dedicated experts who put your health first.",
      "Easy appointments and care when you need it.",
      "We listen, understand, and care for the whole you.",
      "Advanced care in a safe, welcoming environment.",
    ],
    cta: "Book an Appointment",
    badge: "Trusted Experts · Family Healthcare",
    image: "/images/homepage/health-6.webp",
  },
  fa: {
    eye: "چرا کیرول را انتخاب کنید",
    title: "مراقبت قابل اعتماد",
    items: [
      "تیم طبی باتجربه",
      "مراقبت راحت و به‌موقع",
      "رویکرد بیمارمحور",
      "امکانات و فناوری مدرن",
    ],
    desc: [
      "متخصصانی که صحت شما را اولویت می‌دهند.",
      "نوبت‌دهی آسان و مراقبت هنگام نیاز.",
      "می‌شنویم، درک می‌کنیم و همراهتان هستیم.",
      "مراقبت پیشرفته در محیطی امن و دلپذیر.",
    ],
    cta: "رزرو نوبت",
    badge: "متخصصان مورد اعتماد · صحت خانواده",
    image: "/images/homepage/health-6.webp",
  },
};

const icons = [Users, Clock, HeartPulse, Microscope];

export default function WhyChooseUs() {
  const { language } = useLanguage();
  const { openBooking } = useBooking();
  const t = data[language];

  return (
    <section className="bg-secondary px-6 py-16 lg:px-12 lg:py-20">
      <div className="mx-auto grid max-w-[1304px] items-center gap-12 lg:grid-cols-2">
        <div>
          <p className="mb-3 text-[10px] font-bold tracking-[0.12em] text-muted-foreground">
            — &nbsp; {t.eye}
          </p>
          <h2 className="text-[40px] font-extrabold leading-tight">
            {t.title}
          </h2>
          <div className="mt-8 space-y-6">
            {t.items.map((item, i) => {
              const Icon = icons[i] ?? Users;
              return (
                <div key={item} className="flex items-start gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-background text-primary">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold">{item}</h3>
                    <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                      {t.desc[i]}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          <Button
            className="mt-8 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
            onClick={() => openBooking()}
          >
            {t.cta}
            <ArrowRight className="size-4 rtl:rotate-180" />
          </Button>
        </div>

        <div className="relative">
          <img
            src={t.image}
            alt={
              language === "en"
                ? "A doctor listening to her patient during a consultation"
                : "داکتر در حال مشاوره با بیمار"
            }
            className="aspect-[1.15] w-full rounded-3xl object-cover"
            loading="lazy"
          />
          <div className="absolute bottom-6 start-6 end-6 flex items-center gap-3 rounded-xl border border-border/60 bg-background/90 px-5 py-4 backdrop-blur-md">
            <ShieldCheck className="size-7 shrink-0 text-primary" />
            <span className="text-xs font-bold">{t.badge}</span>
          </div>
        </div>
      </div>
    </section>
  );
}