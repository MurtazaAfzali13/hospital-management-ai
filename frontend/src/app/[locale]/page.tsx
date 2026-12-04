import { use } from "react";
import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { LanguageProvider } from "@/components/homepage/LanguageContext";
import { BookingProvider } from "@/components/homepage/BookingContext";
import Navbar from "@/components/homepage/Navbar"
import Hero from "@/components/homepage/Hero";
import OutcomesSection from "@/components/homepage/OutcomesSection";
import ServicesBanner from "@/components/homepage/ServicesBanner";
import PatientStories from "@/components/homepage/PatientStories";
import AboutSection from "@/components/homepage/AboutSection";
import ServicesDirectory from "@/components/homepage/ServicesDirectory";
import WhyChooseUs from "@/components/homepage/WhyChooseUs";
import PreFooterCta from "@/components/homepage/PreFooterCta";
import Footer from "@/components/homepage/Footer"
import AppointmentModal from "@/components/homepage/AppointmentModal";
import SearchModal from "@/components/homepage/SearchModal"
import HospitalCta from "@/components/homepage/HospitalCta";

export const metadata: Metadata = {
  title: "CareWell — Complete Healthcare for Every Stage of Life",
  description:
    "Personalized care, expert doctors, and modern facilities. Discover CareWell healthcare in English and Persian.",
  openGraph: {
    title: "CareWell — Healthcare, with heart.",
    description: "Modern, compassionate healthcare for you and your family.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CareWell — Healthcare, with heart.",
    description: "Modern, compassionate healthcare for you and your family.",
  },
};

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default function HomePage({ params }: HomePageProps) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return (
    <LanguageProvider>
      <BookingProvider>
        <Navbar />
        <main>
          <Hero />
          <OutcomesSection />
          <ServicesBanner />
          <PatientStories />
          <AboutSection />
          <ServicesDirectory />
          <WhyChooseUs />
          <PreFooterCta />
          <HospitalCta />
        </main>
        <Footer />
        <AppointmentModal />
        <SearchModal />
      </BookingProvider>
    </LanguageProvider>
  );
}