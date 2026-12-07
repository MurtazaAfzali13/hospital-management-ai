'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import {
  ArrowRight,
  Building2,
  ChevronDown,
  Eye,
  HeartHandshake,
  HeartPulse,
  Microscope,
  Plus,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Target,
  X,
  type LucideIcon,
} from 'lucide-react';
import { Link, useRouter } from '@/i18n/routing';
import { useAuth } from '@/components/layout/AuthContext';

const VALUE_ICONS: LucideIcon[] = [HeartHandshake, ShieldCheck, Sparkles, HeartPulse];
const FACILITY_ICONS: LucideIcon[] = [Stethoscope, ScanLine, Microscope];

// مسیر نوار قلب (۳ ضربان) در viewBox ‏1200×90
const ECG_PATH =
  'M0 54 H150 L164 44 L178 54 L200 54 L212 22 L230 80 L248 42 L262 54 ' +
  'H520 L534 44 L548 54 L570 54 L582 22 L600 80 L618 42 L632 54 ' +
  'H890 L904 44 L918 54 L940 54 L952 22 L970 80 L988 42 L1002 54 H1200';

function IconBox({ icon: Icon, solid = false }: { icon: LucideIcon; solid?: boolean }) {
  return (
    <span
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
        solid
          ? 'bg-gradient-to-br from-teal-500 to-emerald-500 text-white shadow-sm'
          : 'bg-teal-50 text-teal-600'
      }`}
    >
      <Icon size={21} strokeWidth={1.8} aria-hidden="true" />
    </span>
  );
}

function DirectionArrow() {
  return <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />;
}

export function AboutContent() {
  const t = useTranslations('AboutPage');
  const router = useRouter();
  // bookingHref: لاگین نباشد → /login ، لاگین باشد → داشبورد مناسب نقش و وضعیت پروفایل
  const { bookingHref, isLoading } = useAuth();

  const handleBooking = () => {
    if (isLoading) return; // تا مشخص شدن وضعیت لاگین، مسیر اشتباه نرود
    router.push(bookingHref);
  };

  const stats = t.raw('values.stats') as Array<{ value: string; label: string }>;
  const values = t.raw('values.items') as Array<{ title: string; description: string }>;
  const facilities = t.raw('facilities.items') as Array<{
    title: string;
    description: string;
    detail: string;
  }>;
  const faqs = t.raw('faq.items') as Array<{ question: string; answer: string }>;

  const [openValueIdx, setOpenValueIdx] = useState<number | null>(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [selectedFacilityIdx, setSelectedFacilityIdx] = useState<number | null>(null);

  const selectedFacility =
    selectedFacilityIdx !== null ? facilities[selectedFacilityIdx] : null;
  const SelectedFacilityIcon =
    selectedFacilityIdx !== null ? FACILITY_ICONS[selectedFacilityIdx] : Stethoscope;

  return (
    <div className="container mx-auto max-w-6xl space-y-20 px-4 py-10 text-start">
      {/* ۱. بخش Hero با کارت‌های شناور */}
      <section
        aria-labelledby="about-title"
        className="relative overflow-hidden rounded-[2rem] border border-teal-100/80 bg-gradient-to-br from-teal-50/70 via-white to-emerald-50/50 p-6 shadow-xs sm:p-10 lg:p-14"
      >
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* تصویر داکتر و کارت‌های شناور */}
          <div className="relative mx-auto w-full max-w-md lg:col-span-6">
            <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-3xl bg-slate-100 shadow-md">
              <Image
                src="/images/about-us/physician.webp"
                alt="CareWell Physician"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover object-top"
              />
            </div>

            {/* کارت شناور Mission */}
            <div className="absolute top-6 hidden items-center gap-3 rounded-2xl border border-white/80 bg-white/95 p-3 shadow-lg backdrop-blur-sm sm:flex ltr:-left-6 rtl:-right-6">
              <IconBox icon={Target} />
              <div>
                <p className="text-xs font-bold text-slate-900">
                  {t('hero.notes.missionTitle')}
                </p>
                <p className="text-[11px] text-slate-500">{t('hero.notes.missionSub')}</p>
              </div>
            </div>

            {/* کارت شناور Vision */}
            <div className="absolute top-1/3 hidden items-center gap-3 rounded-2xl border border-white/80 bg-white/95 p-3 shadow-lg backdrop-blur-sm sm:flex ltr:-right-6 rtl:-left-6">
              <IconBox icon={Eye} />
              <div>
                <p className="text-xs font-bold text-slate-900">
                  {t('hero.notes.visionTitle')}
                </p>
                <p className="text-[11px] text-slate-500">{t('hero.notes.visionSub')}</p>
              </div>
            </div>

            {/* کارت شناور Facilities */}
            <div className="absolute -bottom-4 hidden items-center gap-3 rounded-2xl border border-white/80 bg-white/95 p-3 shadow-lg backdrop-blur-sm sm:flex ltr:left-8 rtl:right-8">
              <IconBox icon={Building2} />
              <div>
                <p className="text-xs font-bold text-slate-900">
                  {t('hero.notes.facilitiesTitle')}
                </p>
                <p className="text-[11px] text-slate-500">
                  {t('hero.notes.facilitiesSub')}
                </p>
              </div>
            </div>
          </div>

          {/* متن و دکمه Hero */}
          <div className="space-y-5 lg:col-span-6 lg:ps-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-teal-700 shadow-2xs">
              <Plus className="h-3.5 w-3.5" />
              {t('hero.badge')}
            </span>

            <h1
              id="about-title"
              className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:leading-[1.15]"
            >
              {t('hero.titleLine1')}
              <br />
              <span className="bg-gradient-to-r from-teal-600 to-emerald-500 bg-clip-text text-transparent">
                {t('hero.titleHighlight')}
              </span>
            </h1>

            <p className="max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
              {t('hero.subtitle')}
            </p>

            <div className="pt-2">
              <Link
                href="/doctors"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 px-7 py-3.5 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:from-teal-600 hover:to-emerald-600 hover:shadow-lg"
              >
                <span>{t('hero.cta')}</span>
                <DirectionArrow />
              </Link>
            </div>

            <div className="flex items-center gap-2 pt-2 text-xs font-medium text-slate-500">
              <ShieldCheck className="h-4 w-4 text-teal-600" />
              <span>{t('hero.trust')}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ۲. بخش Our Story */}
      <section
        aria-labelledby="story-title"
        className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12"
      >
        <div className="space-y-4 lg:col-span-5">
          <span className="inline-block rounded-full bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-700">
            {t('story.eyebrow')}
          </span>
          <h2 id="story-title" className="text-3xl font-bold tracking-tight text-slate-900">
            {t('story.title')}
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            {t('story.description')}
          </p>
          <div className="pt-2">
            <a
              href="#our-values"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:from-teal-600 hover:to-emerald-600"
            >
              <span>{t('story.cta')}</span>
              <DirectionArrow />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:col-span-7">
          <div className="group relative aspect-[4/4.3] overflow-hidden rounded-3xl bg-slate-100 shadow-sm">
            <Image
              src="/images/about-us/consultation.webp"
              alt="Doctor consultation"
              fill
              sizes="(max-width: 1024px) 50vw, 30vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <div className="group relative aspect-[4/4.3] overflow-hidden rounded-3xl bg-slate-100 shadow-sm">
            <Image
              src="/images/about-us/care.webp"
              alt="Patient care"
              fill
              sizes="(max-width: 1024px) 50vw, 30vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </div>
      </section>

      {/* ۳. کارت‌های عکس‌دار Vision & Mission */}
      <section aria-label="Vision and Mission" className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <article className="group overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-shadow hover:shadow-md">
          <div className="relative h-60 w-full overflow-hidden bg-slate-100">
            <Image
              src="/images/about-us/hospital.webp"
              alt="CareWell Hospital"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <div className="space-y-3 p-6">
            <div className="flex items-center gap-3">
              <IconBox icon={Eye} solid />
              <h3 className="text-xl font-bold text-slate-900">{t('purpose.visionTitle')}</h3>
            </div>
            <p className="text-sm leading-relaxed text-slate-600">{t('purpose.visionDesc')}</p>
          </div>
        </article>

        <article className="group overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-shadow hover:shadow-md">
          <div className="relative h-60 w-full overflow-hidden bg-slate-100">
            <Image
              src="/images/about-us/doctor.webp"
              alt="CareWell Mission"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <div className="space-y-3 p-6">
            <div className="flex items-center gap-3">
              <IconBox icon={Target} solid />
              <h3 className="text-xl font-bold text-slate-900">{t('purpose.missionTitle')}</h3>
            </div>
            <p className="text-sm leading-relaxed text-slate-600">{t('purpose.missionDesc')}</p>
          </div>
        </article>
      </section>

      {/* ۴. ارزش‌های بنیادین + آمارها + آکاردئون */}
      <section
        id="our-values"
        aria-labelledby="values-title"
        className="grid scroll-mt-10 grid-cols-1 items-start gap-10 lg:grid-cols-12"
      >
        <div className="space-y-4 lg:col-span-6">
          <span className="inline-block rounded-full bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-700">
            {t('values.eyebrow')}
          </span>
          <h2 id="values-title" className="text-3xl font-bold tracking-tight text-slate-900">
            {t('values.title')}
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
            {t('values.subtitle')}
          </p>

          <div className="grid grid-cols-2 gap-6 pt-4 sm:grid-cols-3">
            {stats.map((stat, idx) => (
              <div key={idx}>
                <div className="text-3xl font-extrabold text-slate-900">
                  {stat.value}
                  <span className="text-teal-500">+</span>
                </div>
                <p className="mt-1 text-xs font-medium text-slate-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3 lg:col-span-6">
          {values.map((item, idx) => {
            const Icon = VALUE_ICONS[idx % VALUE_ICONS.length];
            const isOpen = openValueIdx === idx;
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs transition-shadow hover:shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpenValueIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 p-4 text-start"
                >
                  <span className="flex items-center gap-3">
                    <IconBox icon={Icon} />
                    <span className="text-sm font-bold text-slate-900 sm:text-base">
                      {item.title}
                    </span>
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-teal-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 ps-[4.5rem] text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ۵. تجهیزات و امکانات پیشرفته */}
      <section aria-labelledby="facilities-title" className="space-y-10">
        <div className="mx-auto max-w-xl space-y-2 text-center">
          <span className="inline-block rounded-full bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-700">
            {t('facilities.eyebrow')}
          </span>
          <h2 id="facilities-title" className="text-3xl font-bold tracking-tight text-slate-900">
            {t('facilities.title')}
          </h2>
          <p className="text-sm text-slate-600">{t('facilities.subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {facilities.map((facility, idx) => {
            const Icon = FACILITY_ICONS[idx % FACILITY_ICONS.length];
            return (
              <article
                key={idx}
                className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div>
                  <IconBox icon={Icon} />
                  <h3 className="mt-5 text-base font-bold text-slate-900">{facility.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {facility.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedFacilityIdx(idx)}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-600 hover:text-teal-700"
                >
                  <span>{t('facilities.seeMore')}</span>
                  <DirectionArrow />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* ۶. پرسش‌های متداول (FAQ) */}
      <section aria-labelledby="faq-title" className="space-y-8">
        <div className="space-y-2 text-center">
          <span className="inline-block rounded-full bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-700">
            {t('faq.eyebrow')}
          </span>
          <h2 id="faq-title" className="text-3xl font-bold tracking-tight text-slate-900">
            {t('faq.titleBefore')}{' '}
            <span className="text-teal-600">{t('faq.titleHighlight')}</span>{' '}
            {t('faq.titleAfter')}
          </h2>
          <p className="text-sm text-slate-600">{t('faq.subtitle')}</p>
        </div>

        <div className="mx-auto max-w-3xl space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start"
                >
                  <span className="text-sm font-semibold text-slate-900">{faq.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-teal-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm leading-relaxed text-slate-600">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ۷. بنر پایانی دعوت به اقدام (CTA) + نوار قلب */}
      <section
        aria-labelledby="cta-title"
        className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-500 px-8 pb-28 pt-8 text-white shadow-lg sm:px-12 sm:pb-32 sm:pt-12"
      >
        <style>{`
          @keyframes ecg-sweep {
            from { -webkit-mask-position: -100% 0; mask-position: -100% 0; }
            to   { -webkit-mask-position: 200% 0;  mask-position: 200% 0; }
          }
          .ecg-pulse {
            -webkit-mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.25) 55%, #000 92%, transparent 100%);
            mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.25) 55%, #000 92%, transparent 100%);
            -webkit-mask-size: 35% 100%;
            mask-size: 35% 100%;
            -webkit-mask-repeat: no-repeat;
            mask-repeat: no-repeat;
            animation: ecg-sweep 3.4s linear infinite;
          }
          @media (prefers-reduced-motion: reduce) {
            .ecg-pulse { animation: none; -webkit-mask-image: none; mask-image: none; }
          }
        `}</style>

        <div className="relative z-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-teal-50">
              <HeartPulse className="h-4 w-4" />
              <span>{t('cta.eyebrow')}</span>
            </div>
            <h2 id="cta-title" className="max-w-xl text-2xl font-extrabold sm:text-3xl">
              {t('cta.title')}
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-teal-50/90">
              {t('cta.subtitle')}
            </p>
          </div>

          <button
            type="button"
            onClick={handleBooking}
            disabled={isLoading}
            className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-teal-700 shadow-md transition-all hover:-translate-y-0.5 hover:bg-slate-50 disabled:cursor-wait disabled:opacity-70"
          >
            <span>{t('cta.button')}</span>
            <DirectionArrow />
          </button>
        </div>

        {/* نوار قلب: همیشه از چپ به راست، مستقل از جهت RTL */}
        <div
          dir="ltr"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 sm:h-24"
        >
          {/* خط کم‌رنگ ثابت */}
          <svg
            viewBox="0 0 1200 90"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
            fill="none"
          >
            <path
              d={ECG_PATH}
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {/* پالس درخشان که از چپ به راست حرکت می‌کند */}
          <div
            className="ecg-pulse absolute inset-0"
            style={{
              filter:
                'drop-shadow(0 0 6px rgba(255,255,255,0.95)) drop-shadow(0 0 14px rgba(167,243,208,0.8))',
            }}
          >
            <svg
              viewBox="0 0 1200 90"
              preserveAspectRatio="none"
              className="h-full w-full"
              fill="none"
            >
              <path
                d={ECG_PATH}
                stroke="#ffffff"
                strokeWidth="3"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
        </div>
      </section>

      {/* مودال نمایش جزئیات امکانات */}
      {selectedFacility && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setSelectedFacilityIdx(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedFacilityIdx(null)}
              className="absolute top-5 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 ltr:right-5 rtl:left-5"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>

            <IconBox icon={SelectedFacilityIcon} />
            <h3 className="mt-4 text-xl font-bold text-slate-900">{selectedFacility.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {selectedFacility.detail}
            </p>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => {
                  setSelectedFacilityIdx(null);
                  handleBooking();
                }}
                disabled={isLoading}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-teal-600 hover:to-emerald-600 disabled:cursor-wait disabled:opacity-70"
              >
                <span>{t('cta.button')}</span>
                <DirectionArrow />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}