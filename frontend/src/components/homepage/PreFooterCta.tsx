"use client";

import { Calendar, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "../layout/LanguageContext";
import { useBooking } from "../layout/BookingContext";

const data = {
  en: {
    eye: "CAREWELL",
    title: "Book Your Healthcare Appointment Today",
    sub: "Your next step toward better health starts with a conversation.",
    cta: "Book an Appointment",
  },
  fa: {
    eye: "شفاخانه کیرول",
    title: "همین امروز نوبت صحی خود را رزرو کنید",
    sub: "قدم بعدی به سوی سلامتی با یک گفتگو آغاز می‌شود.",
    cta: "رزرو نوبت",
  },
};

export default function PreFooterCta() {
  const { language } = useLanguage();
  const { openBooking } = useBooking();
  const t = data[language];

  return (
    <section className="border-b border-border bg-secondary/60 px-6 py-10 lg:px-12">
      <div className="mx-auto grid max-w-[1304px] items-center gap-6 md:grid-cols-[1fr_auto]">
        <div className="flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-background text-primary">
            <Calendar />
          </span>
          <div>
            <p className="text-[9px] font-bold text-primary">{t.eye}</p>
            <h2 className="mt-1 max-w-md text-xl font-extrabold">{t.title}</h2>
            <p className="mt-2 text-xs text-muted-foreground">{t.sub}</p>
          </div>
        </div>
        <Button
          className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
          onClick={() => openBooking()}
        >
          {t.cta}
          <ArrowRight className="size-4 rtl:rotate-180" />
        </Button>
      </div>
    </section>
  );
}