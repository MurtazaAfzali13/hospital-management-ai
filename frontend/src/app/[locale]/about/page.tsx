import { use } from 'react';
import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { AboutContent } from '@/components/about/AboutContent';

export const metadata: Metadata = {
  title: 'About Us — CareWell Hospital',
  description:
    'Learn more about CareWell Hospital, our mission, medical specialists, and modern patient-centered care.',
};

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