import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing, type Locale } from "@/i18n/routing";
import "../globals.css";

import { LanguageProvider } from "@/components/layout/LanguageContext";
import { BookingProvider } from "@/components/layout/BookingContext";
import AppointmentModal from "@/components/homepage/AppointmentModal";
import SearchModal from "@/components/homepage/SearchModal";
import { AuthProvider } from "@/components/layout/AuthContext";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { PublicChrome } from "@/components/layout/PublicChrome";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isFa = locale === "fa";

  return {
    title: isFa
      ? "شفاخانه وطن — سیستم مدیریت شفاخانه"
      : "Watan Hospital — Hospital Management System",
    description: isFa
      ? "سیستم دوزبانهٔ مدیریت شفاخانهٔ وطن"
      : "Watan Hospital bilingual management system",
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as Locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = await getMessages();
  const isRtl = locale === "fa";

  return (
    <html lang={locale} dir={isRtl ? "rtl" : "ltr"} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Vazirmatn:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <NextIntlClientProvider locale={locale} messages={messages}>
            <AuthProvider>
              <LanguageProvider>
                <BookingProvider>
                  <PublicChrome>{children}</PublicChrome>
                  <AppointmentModal />
                  <SearchModal />
                </BookingProvider>
              </LanguageProvider>
            </AuthProvider>
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
