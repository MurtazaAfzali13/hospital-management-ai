'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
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

/* ──────────────────────────────────────────────────────────────
 * Design tokens (light / dark)
 * ──────────────────────────────────────────────────────────────
 * Light : سطح سفید + زمینه‌ی teal بسیار کم‌رنگ، متن slate-900
 * Dark  : سطوح slate-900/950 با حاشیه‌ی white/10، تأکید روی teal-300
 * هویت اصلی صفحه: «نوار قلب» (ECG) — هیرو با یک‌بار رسم شدن، CTA با پالس دائمی
 * ────────────────────────────────────────────────────────────── */

const VALUE_ICONS: LucideIcon[] = [HeartHandshake, ShieldCheck, Sparkles, HeartPulse];
const FACILITY_ICONS: LucideIcon[] = [Stethoscope, ScanLine, Microscope];

// مسیر نوار قلب (۳ ضربان) در viewBox ‏1200×90
const ECG_PATH =
  'M0 54 H150 L164 44 L178 54 L200 54 L212 22 L230 80 L248 42 L262 54 ' +
  'H520 L534 44 L548 54 L570 54 L582 22 L600 80 L618 42 L632 54 ' +
  'H890 L904 44 L918 54 L940 54 L952 22 L970 80 L988 42 L1002 54 H1200';

// کلاس‌های مشترک
const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-teal-300 dark:focus-visible:ring-offset-slate-950';

const EYEBROW =
  'inline-flex items-center gap-2 rounded-full border border-teal-200/80 bg-teal-50 px-3.5 py-1.5 text-xs font-semibold text-teal-700 dark:border-teal-400/20 dark:bg-teal-400/10 dark:text-teal-300';

const H2 =
  'text-3xl font-extrabold leading-[1.35] text-slate-900 dark:text-white sm:text-4xl sm:leading-[1.3]';

const BODY = 'text-sm leading-8 text-slate-600 dark:text-slate-300 sm:text-base sm:leading-8';

const SURFACE =
  'border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.03] dark:border-white/10 dark:bg-slate-900/70 dark:shadow-none';

const BTN_PRIMARY = `inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-teal-600/25 transition-all duration-300 hover:-translate-y-0.5 hover:from-teal-600 hover:to-emerald-600 hover:shadow-xl hover:shadow-teal-600/30 active:translate-y-0 disabled:cursor-wait disabled:opacity-70 dark:from-teal-400 dark:to-emerald-400 dark:text-slate-950 dark:shadow-teal-400/20 dark:hover:from-teal-300 dark:hover:to-emerald-300 ${FOCUS_RING}`;

/* ───────────────────────── اجزای کوچک ───────────────────────── */

function IconBox({
  icon: Icon,
  solid = false,
  size = 'md',
  className = '',
}: {
  icon: LucideIcon;
  solid?: boolean;
  size?: 'md' | 'lg';
  className?: string;
}) {
  const box = size === 'lg' ? 'h-14 w-14 rounded-2xl' : 'h-11 w-11 rounded-2xl';
  const tone = solid
    ? 'bg-gradient-to-br from-teal-500 to-emerald-500 text-white shadow-md shadow-teal-500/30 dark:from-teal-400 dark:to-emerald-400 dark:text-slate-950 dark:shadow-teal-400/20'
    : 'bg-teal-50 text-teal-600 ring-1 ring-inset ring-teal-100 dark:bg-teal-400/10 dark:text-teal-300 dark:ring-teal-400/20';
  return (
    <span className={`inline-flex shrink-0 items-center justify-center ${box} ${tone} ${className}`}>
      <Icon size={size === 'lg' ? 26 : 21} strokeWidth={1.8} aria-hidden="true" />
    </span>
  );
}

function DirectionArrow() {
  return <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />;
}

/** باز و بسته شدن نرم (بدون ارتفاع ثابت) */
function Collapse({ open, id, children }: { open: boolean; id: string; children: ReactNode }) {
  return (
    <div
      id={id}
      role="region"
      aria-hidden={!open}
      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
        open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
      }`}
    >
      <div className="overflow-hidden">{children}</div>
    </div>
  );
}

/* ───────────────────────── صفحه اصلی ───────────────────────── */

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

  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const selectedFacility =
    selectedFacilityIdx !== null ? facilities[selectedFacilityIdx] : null;
  const SelectedFacilityIcon =
    selectedFacilityIdx !== null ? FACILITY_ICONS[selectedFacilityIdx] : Stethoscope;

  // مودال: Escape، قفل اسکرول، فوکوس اولیه و بازگردانی فوکوس
  useEffect(() => {
    if (selectedFacilityIdx === null) return;
    const trigger = triggerRef.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedFacilityIdx(null);
    };
    document.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
      trigger?.focus();
    };
  }, [selectedFacilityIdx]);

  // کارت‌های شناور هیرو (دسکتاپ) و کارت‌های ساده (موبایل)
  const notes = [
    {
      Icon: Target,
      title: t('hero.notes.missionTitle'),
      sub: t('hero.notes.missionSub'),
      pos: 'top-8 -start-8',
      delay: '0.9s',
    },
    {
      Icon: Eye,
      title: t('hero.notes.visionTitle'),
      sub: t('hero.notes.visionSub'),
      pos: 'top-1/3 -end-8',
      delay: '1.15s',
    },
    {
      Icon: Building2,
      title: t('hero.notes.facilitiesTitle'),
      sub: t('hero.notes.facilitiesSub'),
      pos: '-bottom-5 start-10',
      delay: '1.4s',
    },
  ];

  return (
    <div className="container mx-auto max-w-6xl space-y-24 px-4 py-10 text-start sm:space-y-28 sm:py-14">
      {/* کیف‌فریم‌ها: فقط همین‌جا تعریف می‌شوند و احترام به prefers-reduced-motion */}
      <style>{`
        @keyframes cw-ecg-reveal {
          from { clip-path: inset(0 100% 0 0); }
          to   { clip-path: inset(0 0 0 0); }
        }
        @keyframes cw-ecg-sweep {
          from { -webkit-mask-position: -100% 0; mask-position: -100% 0; }
          to   { -webkit-mask-position: 200% 0;  mask-position: 200% 0; }
        }
        @keyframes cw-pop {
          from { opacity: 0; transform: translateY(12px) scale(.97); }
          to   { opacity: 1; transform: none; }
        }
        @keyframes cw-fade { from { opacity: 0; } to { opacity: 1; } }
        .cw-ecg-reveal { animation: cw-ecg-reveal 2.2s cubic-bezier(.4,0,.2,1) .2s both; }
        .cw-pop { animation: cw-pop .6s cubic-bezier(.2,.8,.2,1) both; }
        .cw-fade { animation: cw-fade .25s ease-out both; }
        .ecg-pulse {
          -webkit-mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.25) 55%, #000 92%, transparent 100%);
          mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.25) 55%, #000 92%, transparent 100%);
          -webkit-mask-size: 35% 100%;
          mask-size: 35% 100%;
          -webkit-mask-repeat: no-repeat;
          mask-repeat: no-repeat;
          animation: cw-ecg-sweep 3.4s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .cw-ecg-reveal, .cw-pop, .cw-fade { animation: none; }
          .ecg-pulse { animation: none; -webkit-mask-image: none; mask-image: none; }
        }
      `}</style>

      {/* ───────── ۱. Hero ───────── */}
      <section
        aria-labelledby="about-title"
        className="relative isolate overflow-hidden rounded-[2.5rem] border border-teal-100 bg-gradient-to-br from-teal-50 via-white to-emerald-50/70 p-6 shadow-sm sm:p-10 lg:p-14 dark:border-white/10 dark:from-slate-900 dark:via-slate-950 dark:to-teal-950/50 dark:shadow-none"
      >
        {/* بافت نقطه‌ای محو */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_1px_1px,rgba(13,148,136,0.16)_1px,transparent_0)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)] dark:bg-[radial-gradient(circle_at_1px_1px,rgba(94,234,212,0.10)_1px,transparent_0)]"
        />
        {/* هاله‌های رنگی */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-24 -top-24 -z-10 h-80 w-80 rounded-full bg-teal-300/30 blur-3xl dark:bg-teal-500/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -start-20 -z-10 h-72 w-72 rounded-full bg-emerald-300/25 blur-3xl dark:bg-emerald-500/10"
        />
        {/* نوار قلب پس‌زمینه: یک‌بار از چپ به راست رسم می‌شود */}
        <div
          dir="ltr"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-24 sm:h-28"
        >
          <svg
            viewBox="0 0 1200 90"
            preserveAspectRatio="none"
            className="cw-ecg-reveal h-full w-full text-teal-500/25 dark:text-teal-300/25"
            fill="none"
          >
            <path
              d={ECG_PATH}
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>

        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* تصویر + کارت‌های شناور */}
          <div className="relative mx-auto w-full max-w-md lg:col-span-6">
            {/* قاب افست پشت تصویر */}
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-y-3 rounded-[2rem] bg-gradient-to-br from-teal-400/40 to-emerald-300/20 ltr:translate-x-3 rtl:-translate-x-3 dark:from-teal-400/20 dark:to-emerald-400/10"
            />
            <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-[2rem] bg-slate-100 shadow-xl shadow-teal-900/10 ring-1 ring-black/5 dark:bg-slate-800 dark:shadow-black/40 dark:ring-white/10">
              <Image
                src="/images/about-us/about-us.webp"
                alt="CareWell Physician"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover object-top dark:brightness-90"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-slate-950/25 via-transparent to-transparent dark:from-slate-950/50"
              />
            </div>

            {/* کارت‌های شناور (از sm به بالا) */}
            {notes.map(({ Icon, title, sub, pos, delay }) => (
              <div
                key={title}
                style={{ animationDelay: delay }}
                className={`cw-pop absolute ${pos} hidden items-center gap-3 rounded-2xl border border-white/80 bg-white/90 p-3 pe-5 shadow-xl shadow-slate-900/10 backdrop-blur-md sm:flex dark:border-white/10 dark:bg-slate-900/80 dark:shadow-black/40`}
              >
                <IconBox icon={Icon} />
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{title}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{sub}</p>
                </div>
              </div>
            ))}

            {/* موبایل: همان سه کارت به‌صورت ساده زیر تصویر */}
            <div className="relative mt-8 grid grid-cols-1 gap-3 sm:hidden">
              {notes.map(({ Icon, title, sub }) => (
                <div
                  key={title}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/90 p-3 backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/70"
                >
                  <IconBox icon={Icon} />
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* متن */}
          <div className="space-y-6 lg:col-span-6 lg:ps-8">
            <span className={`${EYEBROW} bg-white shadow-sm dark:bg-teal-400/10`}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {t('hero.badge')}
            </span>

            <h1
              id="about-title"
              className="text-4xl font-black leading-[1.35] text-slate-900 sm:text-5xl sm:leading-[1.3] lg:text-6xl lg:leading-[1.25] dark:text-white"
            >
              {t('hero.titleLine1')}
              <br />
              <span className="bg-gradient-to-r from-teal-600 to-emerald-500 bg-clip-text text-transparent dark:from-teal-300 dark:to-emerald-300">
                {t('hero.titleHighlight')}
              </span>
            </h1>

            <p className="max-w-md text-sm leading-8 text-slate-600 sm:text-base sm:leading-8 dark:text-slate-300">
              {t('hero.subtitle')}
            </p>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-4 pt-2">
              <Link href="/doctors" className={BTN_PRIMARY}>
                <span>{t('hero.cta')}</span>
                <DirectionArrow />
              </Link>

              <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-teal-100 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>{t('hero.trust')}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── ۲. Our Story ───────── */}
      <section
        aria-labelledby="story-title"
        className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12"
      >
        <div className="space-y-5 lg:col-span-5">
          <span className={EYEBROW}>{t('story.eyebrow')}</span>
          <h2 id="story-title" className={H2}>
            {t('story.title')}
          </h2>
          <p className={BODY}>{t('story.description')}</p>
          <div className="pt-2">
            <a href="#our-values" className={BTN_PRIMARY}>
              <span>{t('story.cta')}</span>
              <DirectionArrow />
            </a>
          </div>
        </div>

        {/* دو تصویر با چیدمان پله‌ای */}
        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:col-span-7">
          <div className="group relative aspect-[4/4.6] overflow-hidden rounded-[1.75rem] bg-slate-100 shadow-md ring-1 ring-black/5 dark:bg-slate-800 dark:ring-white/10">
            <Image
              src="/images/about-us/consultation.webp"
              alt="Doctor consultation"
              fill
              sizes="(max-width: 1024px) 50vw, 30vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none dark:brightness-90"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-transparent"
            />
          </div>
          <div className="group relative mt-10 aspect-[4/4.6] overflow-hidden rounded-[1.75rem] bg-slate-100 shadow-md ring-1 ring-black/5 sm:mt-14 dark:bg-slate-800 dark:ring-white/10">
            <Image
              src="/images/about-us/care.webp"
              alt="Patient care"
              fill
              sizes="(max-width: 1024px) 50vw, 30vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none dark:brightness-90"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-transparent"
            />
          </div>
        </div>
      </section>

      {/* ───────── ۳. Vision & Mission ───────── */}
      <section aria-label="Vision and Mission" className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {[
          {
            icon: Eye,
            src: '/images/about-us/hospital.webp',
            alt: 'CareWell Hospital',
            pos: 'object-center',
            title: t('purpose.visionTitle'),
            desc: t('purpose.visionDesc'),
          },
          {
            icon: Target,
            src: '/images/about-us/doctor.webp',
            alt: 'CareWell Mission',
            pos: 'object-top',
            title: t('purpose.missionTitle'),
            desc: t('purpose.missionDesc'),
          },
        ].map((card) => (
          <article
            key={card.title}
            className={`group overflow-hidden rounded-[2rem] ${SURFACE} transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-teal-900/10 dark:hover:border-teal-400/30 dark:hover:shadow-none`}
          >
            <div className="relative h-64 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
              <Image
                src={card.src}
                alt={card.alt}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className={`object-cover ${card.pos} transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none dark:brightness-90`}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-white via-white/0 to-transparent dark:from-slate-900 dark:via-slate-900/0"
              />
            </div>
            <div className="relative space-y-3 px-7 pb-8">
              <IconBox
                icon={card.icon}
                solid
                size="lg"
                className="-mt-12 ring-4 ring-white dark:ring-slate-900"
              />
              <h3 className="pt-2 text-xl font-bold text-slate-900 dark:text-white">{card.title}</h3>
              <p className="text-sm leading-8 text-slate-600 dark:text-slate-300">{card.desc}</p>
            </div>
          </article>
        ))}
      </section>

      {/* ───────── ۴. Values + Stats + Accordion ───────── */}
      <section
        id="our-values"
        aria-labelledby="values-title"
        className="grid scroll-mt-10 grid-cols-1 items-start gap-12 lg:grid-cols-12"
      >
        <div className="space-y-5 lg:sticky lg:top-24 lg:col-span-6">
          <span className={EYEBROW}>{t('values.eyebrow')}</span>
          <h2 id="values-title" className={H2}>
            {t('values.title')}
          </h2>
          <p className={`${BODY} max-w-md`}>{t('values.subtitle')}</p>

          {/* آمار: «علائم حیاتی» با خط تأکید ابتدای هر آیتم */}
          <dl className="grid grid-cols-2 gap-x-6 gap-y-7 pt-5 sm:grid-cols-3">
            {stats.map((stat, idx) => (
              <div
                key={idx}
                className="border-s-2 border-teal-500/40 ps-4 dark:border-teal-300/40"
              >
                <dd className="text-3xl font-black tabular-nums text-slate-900 sm:text-4xl dark:text-white">
                  {stat.value}
                  <span className="text-teal-500 dark:text-teal-300">+</span>
                </dd>
                <dt className="mt-1.5 text-xs font-medium leading-6 text-slate-500 dark:text-slate-400">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>

        <div className="space-y-3 lg:col-span-6">
          {values.map((item, idx) => {
            const Icon = VALUE_ICONS[idx % VALUE_ICONS.length];
            const isOpen = openValueIdx === idx;
            return (
              <div
                key={idx}
                className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
                  isOpen
                    ? 'border-teal-300 bg-teal-50/60 shadow-md shadow-teal-900/5 dark:border-teal-400/30 dark:bg-teal-400/[0.06] dark:shadow-none'
                    : 'border-slate-200/80 bg-white hover:border-teal-200 dark:border-white/10 dark:bg-slate-900/70 dark:hover:border-white/20'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenValueIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  aria-controls={`value-panel-${idx}`}
                  className={`flex w-full items-center justify-between gap-4 rounded-2xl p-4 text-start ${FOCUS_RING}`}
                >
                  <span className="flex items-center gap-3">
                    <IconBox icon={Icon} solid={isOpen} />
                    <span className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                      {item.title}
                    </span>
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-4 w-4 shrink-0 transition-transform duration-300 motion-reduce:transition-none ${
                      isOpen
                        ? 'rotate-180 text-teal-600 dark:text-teal-300'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                </button>
                <Collapse open={isOpen} id={`value-panel-${idx}`}>
                  <p className="px-4 pb-5 text-sm leading-8 text-slate-600 ps-[4.5rem] dark:text-slate-300">
                    {item.description}
                  </p>
                </Collapse>
              </div>
            );
          })}
        </div>
      </section>

      {/* ───────── ۵. Facilities ───────── */}
      <section aria-labelledby="facilities-title" className="space-y-12">
        <div className="mx-auto max-w-xl space-y-3 text-center">
          <span className={EYEBROW}>{t('facilities.eyebrow')}</span>
          <h2 id="facilities-title" className={H2}>
            {t('facilities.title')}
          </h2>
          <p className="text-sm leading-8 text-slate-600 dark:text-slate-300">
            {t('facilities.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {facilities.map((facility, idx) => {
            const Icon = FACILITY_ICONS[idx % FACILITY_ICONS.length];
            return (
              <article
                key={idx}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl ${SURFACE} p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-teal-300 hover:shadow-xl hover:shadow-teal-900/10 dark:hover:border-teal-400/30 dark:hover:bg-slate-900 dark:hover:shadow-none`}
              >
                {/* خط تأکید بالای کارت */}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-teal-500/70 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:via-teal-300/70"
                />
                {/* آیکن نیمه‌شفاف در گوشه */}
                <Icon
                  aria-hidden="true"
                  strokeWidth={1.2}
                  className="pointer-events-none absolute -bottom-6 -end-6 h-32 w-32 text-teal-500/[0.07] transition-transform duration-500 group-hover:scale-110 dark:text-teal-300/[0.07]"
                />

                <div className="relative">
                  <IconBox icon={Icon} size="lg" />
                  <h3 className="mt-6 text-lg font-bold text-slate-900 dark:text-white">
                    {facility.title}
                  </h3>
                  <p className="mt-3 text-sm leading-8 text-slate-600 dark:text-slate-300">
                    {facility.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    triggerRef.current = e.currentTarget;
                    setSelectedFacilityIdx(idx);
                  }}
                  aria-haspopup="dialog"
                  className={`relative mt-6 inline-flex w-fit items-center gap-1.5 rounded-full text-xs font-bold text-teal-700 hover:text-teal-900 dark:text-teal-300 dark:hover:text-teal-200 ${FOCUS_RING}`}
                >
                  <span>{t('facilities.seeMore')}</span>
                  <DirectionArrow />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* ───────── ۶. FAQ ───────── */}
      <section
        aria-labelledby="faq-title"
        className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12"
      >
        <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-4">
          <span className={EYEBROW}>{t('faq.eyebrow')}</span>
          <h2 id="faq-title" className={H2}>
            {t('faq.titleBefore')}{' '}
            <span className="text-teal-600 dark:text-teal-300">{t('faq.titleHighlight')}</span>{' '}
            {t('faq.titleAfter')}
          </h2>
          <p className="text-sm leading-8 text-slate-600 dark:text-slate-300">
            {t('faq.subtitle')}
          </p>
        </div>

        <div className="space-y-3 lg:col-span-8">
          {faqs.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={idx}
                className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
                  isOpen
                    ? 'border-teal-300 bg-white shadow-md shadow-teal-900/5 dark:border-teal-400/30 dark:bg-slate-900 dark:shadow-none'
                    : 'border-slate-200/80 bg-white hover:border-teal-200 dark:border-white/10 dark:bg-slate-900/70 dark:hover:border-white/20'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${idx}`}
                  className={`flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-start ${FOCUS_RING}`}
                >
                  <span className="text-sm font-bold leading-7 text-slate-900 sm:text-base dark:text-white">
                    {faq.question}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 motion-reduce:transition-none ${
                      isOpen
                        ? 'rotate-45 bg-teal-500 text-white dark:bg-teal-300 dark:text-slate-950'
                        : 'bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-300'
                    }`}
                  >
                    <Plus className="h-4 w-4" />
                  </span>
                </button>
                <Collapse open={isOpen} id={`faq-panel-${idx}`}>
                  <p className="px-5 pb-5 text-sm leading-8 text-slate-600 dark:text-slate-300">
                    {faq.answer}
                  </p>
                </Collapse>
              </div>
            );
          })}
        </div>
      </section>

      {/* ───────── ۷. CTA + نوار قلب ───────── */}
      <section
        aria-labelledby="cta-title"
        className="relative isolate overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-teal-600 via-teal-600 to-emerald-500 px-8 pb-32 pt-10 text-white shadow-xl shadow-teal-900/15 sm:px-14 sm:pb-36 sm:pt-14 dark:from-teal-900 dark:via-teal-950 dark:to-slate-950 dark:shadow-none dark:ring-1 dark:ring-inset dark:ring-teal-300/20"
      >
        {/* هاله‌ها */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 end-10 -z-10 h-72 w-72 rounded-full bg-white/15 blur-3xl dark:bg-teal-400/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 start-0 -z-10 h-64 w-64 rounded-full bg-emerald-300/20 blur-3xl dark:bg-emerald-500/10"
        />

        <div className="relative z-10 flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white ring-1 ring-inset ring-white/20 backdrop-blur-sm dark:bg-teal-300/10 dark:text-teal-200 dark:ring-teal-300/20">
              <HeartPulse className="h-4 w-4" aria-hidden="true" />
              <span>{t('cta.eyebrow')}</span>
            </div>
            <h2
              id="cta-title"
              className="max-w-xl text-2xl font-black leading-[1.5] sm:text-3xl sm:leading-[1.5]"
            >
              {t('cta.title')}
            </h2>
            <p className="max-w-lg text-sm leading-8 text-teal-50/90 dark:text-slate-300">
              {t('cta.subtitle')}
            </p>
          </div>

          <button
            type="button"
            onClick={handleBooking}
            disabled={isLoading}
            className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-white px-8 py-4 text-sm font-black text-teal-700 shadow-lg shadow-teal-950/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-teal-50 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-teal-700 disabled:cursor-wait disabled:opacity-70 dark:text-teal-900 dark:focus-visible:ring-teal-200 dark:focus-visible:ring-offset-teal-950"
          >
            <span>{t('cta.button')}</span>
            <DirectionArrow />
          </button>
        </div>

        {/* نوار قلب: همیشه چپ‌به‌راست، مستقل از جهت RTL */}
        <div
          dir="ltr"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 sm:h-24"
        >
          {/* خط کم‌رنگ ثابت */}
          <svg
            viewBox="0 0 1200 90"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full text-white/30 dark:text-teal-300/25"
            fill="none"
          >
            <path
              d={ECG_PATH}
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {/* پالس درخشان */}
          <div
            className="ecg-pulse absolute inset-0 text-white dark:text-teal-200"
            style={{
              filter:
                'drop-shadow(0 0 6px rgba(255,255,255,0.9)) drop-shadow(0 0 14px rgba(94,234,212,0.8))',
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
                stroke="currentColor"
                strokeWidth="3"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
        </div>
      </section>

      {/* ───────── مودال جزئیات امکانات ───────── */}
      {selectedFacility && (
        <div
          className="cw-fade fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedFacilityIdx(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="facility-dialog-title"
            className="cw-pop relative w-full max-w-lg overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-2xl shadow-slate-950/20 dark:border-white/10 dark:bg-slate-900 dark:shadow-black/60"
            onClick={(e) => e.stopPropagation()}
          >
            {/* نوار تزئینی بالا */}
            <div
              aria-hidden="true"
              className="h-1.5 w-full bg-gradient-to-r from-teal-500 via-emerald-400 to-teal-500 dark:from-teal-300 dark:via-emerald-300 dark:to-teal-300"
            />

            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => setSelectedFacilityIdx(null)}
              className={`absolute end-4 top-5 rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-white/10 dark:hover:text-white ${FOCUS_RING}`}
              aria-label="Close"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="p-6 sm:p-8">
              <IconBox icon={SelectedFacilityIcon} solid size="lg" />
              <h3
                id="facility-dialog-title"
                className="mt-5 text-xl font-bold text-slate-900 dark:text-white"
              >
                {selectedFacility.title}
              </h3>
              <p className="mt-3 text-sm leading-8 text-slate-600 dark:text-slate-300">
                {selectedFacility.detail}
              </p>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFacilityIdx(null);
                    handleBooking();
                  }}
                  disabled={isLoading}
                  className={`${BTN_PRIMARY} cursor-pointer !py-3`}
                >
                  <span>{t('cta.button')}</span>
                  <DirectionArrow />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
