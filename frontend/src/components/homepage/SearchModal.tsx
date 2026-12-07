"use client";

import { useState } from "react";
import { Search, ArrowUpRight, Stethoscope } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Link } from "@/i18n/routing";
import { useLanguage } from "../layout/LanguageContext";
import { useBooking } from "../layout/BookingContext";

const data = {
  en: {
    title: "How can we care for you?",
    sub: "Find a department or healthcare service.",
    placeholder: "Search services…",
    empty: "No services found.",
    items: [
      "Primary Care",
      "Specialist Care",
      "Diagnostic Services",
      "Mental Health",
      "Pediatrics",
      "Preventive Care",
      "Diabetes Management",
      "Family Healthcare",
    ],
  },
  fa: {
    title: "چگونه از شما مراقبت کنیم؟",
    sub: "بخش یا خدمات صحی مورد نظر را پیدا کنید.",
    placeholder: "جستجوی خدمات…",
    empty: "خدمتی یافت نشد.",
    items: [
      "مراقبت اولیه",
      "مراقبت تخصصی",
      "خدمات تشخیصی",
      "صحت روان",
      "اطفال",
      "مراقبت پیشگیرانه",
      "مدیریت دیابت",
      "صحت خانواده",
    ],
  },
};

export default function SearchModal() {
  const { language } = useLanguage();
  const { isSearchOpen, closeSearch } = useBooking();
  const [query, setQuery] = useState("");
  const t = data[language];

  const results = t.items.filter((item, i) =>
    `${item} ${data.en.items[i]} ${data.fa.items[i]}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  return (
    <Dialog
      open={isSearchOpen}
      onOpenChange={(open) => {
        if (!open) {
          closeSearch();
          setQuery("");
        }
      }}
    >
      <DialogContent className="w-[calc(100%-2rem)] rounded-2xl p-7">
        <div dir={language === "fa" ? "rtl" : "ltr"}>
          <DialogTitle className="text-xl">{t.title}</DialogTitle>
          <DialogDescription className="mt-3">{t.sub}</DialogDescription>
          <div className="relative mt-6">
            <Search className="absolute start-3 top-3 size-4 text-muted-foreground" />
            <Input
              className="h-10 ps-10"
              aria-label={t.placeholder}
              placeholder={t.placeholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="mt-4 max-h-80 space-y-1 overflow-y-auto">
            {results.length ? (
              results.map((item) => (
                <Link
                  key={item}
                  href="/services"
                  onClick={closeSearch}
                  className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors hover:bg-secondary"
                >
                  <Stethoscope className="size-4 text-primary" />
                  <span className="flex-1">{item}</span>
                  <ArrowUpRight className="size-4 text-primary rtl:-scale-x-100" />
                </Link>
              ))
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">
                {t.empty}
              </p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}