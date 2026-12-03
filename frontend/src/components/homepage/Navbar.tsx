"use client";

import { useState } from "react";
import { Plus, Search, Menu, X, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/routing";
import { useLanguage } from "./LanguageContext";
import { useBooking } from "./BookingContext";

const data = {
  en: {
    brand: "CareWell",
    tag: "Healthcare, with heart.",
    nav: ["Our Services", "Doctors", "Health Plans", "About Us", "Contact"],
    signin: "Sign In",
    book: "Book Appointment",
    search: "Search",
    menu: "Menu",
  },
  fa: {
    brand: "شفاخانه کیرول",
    tag: "مراقبت صحی، از دل.",
    nav: ["خدمات ما", "داکتران", "برنامه‌های صحی", "درباره ما", "تماس"],
    signin: "ورود",
    book: "رزرو نوبت",
    search: "جستجو",
    menu: "فهرست",
  },
};

const links = ["/services", "/doctors", "/health-plans", "/about", "/contact"];

export default function Navbar() {
  const { language, setLanguage } = useLanguage();
  const { openBooking, openSearch } = useBooking();
  const [menu, setMenu] = useState(false);
  const t = data[language];

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95 backdrop-blur-md">
      <div className="mx-auto grid h-24 max-w-[1400px] grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-6 lg:flex lg:justify-between lg:px-12">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Plus strokeWidth={4} className="size-7" />
          </span>
          <span className="min-w-0">
            <span className="block text-xl font-extrabold">{t.brand}</span>
            <span className="block text-[9px] font-medium text-muted-foreground">
              {t.tag}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 xl:flex">
          {t.nav.map((label, i) => (
            <Link
              key={label}
              href={links[i]}
              className="text-xs font-semibold transition-colors hover:text-primary"
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={openSearch}
            aria-label={t.search}
          >
            <Search />
          </Button>

          <div
            className="flex items-center rounded-full border border-border bg-secondary p-1"
            dir="ltr"
          >
            <Button
              variant={language === "en" ? "default" : "ghost"}
              size="sm"
              className={`h-7 rounded-full px-3 text-[10px] font-semibold ${
                language === "en"
                  ? "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90"
                  : ""
              }`}
              onClick={() => setLanguage("en")}
            >
              EN
            </Button>
            <Button
              variant={language === "fa" ? "default" : "ghost"}
              size="sm"
              className={`h-7 rounded-full px-3 text-[10px] font-semibold ${
                language === "fa"
                  ? "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90"
                  : ""
              }`}
              onClick={() => setLanguage("fa")}
            >
              فارسی
            </Button>
          </div>

          <Link
            href="/sign-in"
            className="hidden text-xs font-semibold transition-colors hover:text-primary lg:block"
          >
            {t.signin}
          </Link>

          <Button
            className="hidden h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 md:inline-flex"
            onClick={() => openBooking()}
          >
            {t.book}
            <ArrowUpRight className="size-4 rtl:-scale-x-100" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="xl:hidden"
            aria-label={t.menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {menu && (
        <nav className="grid gap-4 border-t border-border bg-background px-6 py-6 xl:hidden">
          {t.nav.map((label, i) => (
            <Link
              key={label}
              href={links[i]}
              onClick={() => setMenu(false)}
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              {label}
            </Link>
          ))}
          <Link
            href="/sign-in"
            onClick={() => setMenu(false)}
            className="text-sm font-medium transition-colors hover:text-primary"
          >
            {t.signin}
          </Link>
          <Button
            className="rounded-full bg-primary font-semibold text-primary-foreground hover:bg-primary/90"
            onClick={() => {
              setMenu(false);
              openBooking();
            }}
          >
            {t.book}
          </Button>
        </nav>
      )}
    </header>
  );
}