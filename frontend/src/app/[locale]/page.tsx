import { use } from "react";
import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import Hero from "@/components/homepage/Hero";
import OutcomesSection from "@/components/homepage/OutcomesSection";
import ServicesBanner from "@/components/homepage/ServicesBanner";
import PatientStories from "@/components/homepage/PatientStories";
import AboutSection from "@/components/homepage/AboutSection";
import ServicesDirectory from "@/components/homepage/ServicesDirectory";
import WhyChooseUs from "@/components/homepage/WhyChooseUs";
import PreFooterCta from "@/components/homepage/PreFooterCta";
import HospitalCta from "@/components/homepage/HospitalCta";

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  const isPersian = locale === "fa" || locale === "prs";

  if (isPersian) {
    return {
      title: "شفاخانه وطن | شفاخانه عمومی و تخصصی",
      description:
        "خدمات صحی معیاری، داکتران متخصص و امکانات مدرن طبی برای شما و خانواده‌تان. نوبت‌گیری آنلاین و مراقبت‌های ۲۴ ساعته در شفاخانه عمومی و تخصصی وطن.",
      keywords: [
        "شفاخانه وطن",
        "شفاخانه عمومی و تخصصی",
        "خدمات صحی",
        "داکتران متخصص",
        "نوبت‌گیری آنلاین",
      ],
      openGraph: {
        title: "شفاخانه وطن — مراقبت‌های صحی با معیارهای مدرن",
        description:
          "شفاخانه عمومی و تخصصی وطن؛ همراه مطمئن صحت و سلامت شما و خانواده‌تان.",
        type: "website",
        locale: "fa_AF",
        siteName: "شفاخانه وطن",
      },
      twitter: {
        card: "summary_large_image",
        title: "شفاخانه وطن | شفاخانه عمومی و تخصصی",
        description:
          "خدمات صحی معیاری، داکتران متخصص و امکانات مدرن طبی برای شما و خانواده‌تان.",
      },
    };
  }

  return {
    title: "Watan Hospital | General & Specialized Healthcare",
    description:
      "Trusted medical care, expert specialists, and modern facilities. Experience compassionate, 24/7 general and specialized healthcare at Watan Hospital.",
    keywords: [
      "Watan Hospital",
      "General and Specialized Hospital",
      "Healthcare",
      "Medical Specialists",
      "Online Appointment",
    ],
    openGraph: {
      title: "Watan Hospital — Modern Healthcare, With Heart",
      description:
        "Comprehensive general and specialized medical care for you and your family.",
      type: "website",
      locale: "en_US",
      siteName: "Watan Hospital",
    },
    twitter: {
      card: "summary_large_image",
      title: "Watan Hospital | General & Specialized Healthcare",
      description:
        "Trusted medical care, expert specialists, and modern facilities for you and your family.",
    },
  };
}

export default function HomePage({ params }: HomePageProps) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return (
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
  );
}