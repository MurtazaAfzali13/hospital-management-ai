import { use } from 'react';
import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { AboutContent } from '@/components/about/AboutContent';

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

interface AboutPageProps {
  params: Promise<{ locale: string }>;
}

export default function AboutPage({ params }: AboutPageProps) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return (
    <main>
      <AboutContent />
    </main>
  );
}