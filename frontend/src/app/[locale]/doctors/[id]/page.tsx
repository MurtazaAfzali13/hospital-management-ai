import { Suspense } from 'react';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import {
  ArrowLeft,
  ArrowUpRight,
  Banknote,
  CalendarPlus,
  Clock,
  Stethoscope,
  ZoomIn,
} from 'lucide-react';
import { Link } from '@/i18n/routing';
import { createClient } from '@/lib/supabase/server';
import { DoctorDetailsSkeleton } from '@/components/doctors/DoctorDetailsSkeleton';
import type { DoctorWithProfile, WorkingHours } from '@/types/database';

const DAY_ORDER: (keyof WorkingHours)[] = ['sat', 'sun', 'mon', 'tue', 'wed', 'thu', 'fri'];

async function DoctorDetailsContent({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id, locale } = await params;
  const t = await getTranslations('DoctorsPage');
  const isEn = locale === 'en';
  const supabase = await createClient();

  // دریافت هم‌زمان اطلاعات داکتر و وضعیت لاگین کاربر (سمت سرور)
  const [{ data, error }, authResult] = await Promise.all([
    supabase
      .from('doctors')
      .select(`
        id,
        specialty,
        specialty_en,
        consultation_fee,
        bio,
        bio_en,
        working_hours,
        is_active,
        created_at,
        profiles!inner (
          id,
          full_name,
          full_name_en,
          avatar_url
        )
      `)
      .eq('id', id)
      .eq('is_active', true)
      .single(),
    supabase.auth.getUser(),
  ]);

  if (error || !data) {
    notFound();
  }

  // رزرو نوبت: لاگین‌کرده ← داشبورد مریض، لاگین‌نکرده ← صفحه ورود
  const bookHref = authResult.data.user ? '/dashboard/patient' : '/login';

  const doctor = data as unknown as DoctorWithProfile;
  const displayName = (isEn && doctor.profiles.full_name_en) || doctor.profiles.full_name;
  const displaySpecialty = (isEn && doctor.specialty_en) || doctor.specialty;
  const displayBio = (isEn && doctor.bio_en) || doctor.bio;
  const formattedFee = doctor.consultation_fee.toLocaleString(isEn ? 'en-US' : 'fa-IR');

  const workingHoursEntries = doctor.working_hours
    ? DAY_ORDER.filter((day) => doctor.working_hours?.[day]).map((day) => ({
        day,
        hours: doctor.working_hours![day]!,
      }))
    : [];

  return (
    <>
      <style>{`
        @keyframes dd-in {
          from { opacity: 0; transform: translateY(22px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes dd-drift {
          0%, 100% { transform: translate(0, 0); }
          50%      { transform: translate(24px, -18px); }
        }
        .dd-in    { animation: dd-in 0.7s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .dd-drift { animation: dd-drift 9s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .dd-in, .dd-drift { animation: none; }
        }
      `}</style>

      {/* پس‌زمینه تزئینی */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="dd-drift absolute -top-28 start-[6%] size-[420px] rounded-full bg-emerald-400/20 blur-[120px]" />
        <div className="absolute -bottom-32 end-[4%] size-[460px] rounded-full bg-teal-400/15 blur-[140px]" />
        <div className="absolute inset-0 opacity-50 [background-image:linear-gradient(to_right,rgba(120,120,140,0.10)_1px,transparent_1px),linear-gradient(to_bottom,rgba(120,120,140,0.10)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      </div>

      {/* بازگشت */}
      <div className="dd-in mb-6">
        <Link
          href="/doctors"
          className="group inline-flex items-center gap-2 rounded-full border border-border/80 bg-background/70 py-1.5 pe-4 ps-1.5 text-xs font-semibold text-muted-foreground backdrop-blur transition-all duration-300 hover:border-emerald-500 hover:text-emerald-600"
        >
          <span className="grid size-7 place-items-center rounded-full bg-emerald-500/10 text-emerald-600 transition-all duration-300 group-hover:bg-emerald-600 group-hover:text-white">
            <ArrowLeft className="size-4 rtl:rotate-180" />
          </span>
          <span>{t('backToDoctors')}</span>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* ستون عکس */}
        <aside className="dd-in lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <Link
              href={`/doctors/${doctor.id}/image`}
              className="group relative isolate block aspect-[4/5] cursor-zoom-in overflow-hidden rounded-[2rem] border border-border/70 bg-secondary shadow-[0_30px_60px_-30px] shadow-emerald-600/40"
            >
              <Image
                src={doctor.profiles.avatar_url || '/images/doctors/doctor-1.webp'}
                alt={displayName}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                priority
              />

              {/* گرادیان خوانایی متن */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-600/40 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

              {/* آیکن زوم */}
              <span className="absolute end-4 top-4 grid size-11 place-items-center rounded-full border border-white/30 bg-white/15 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:scale-100 group-hover:opacity-100 motion-safe:scale-90">
                <ZoomIn className="size-5" />
              </span>

              {/* نام و تخصص روی عکس */}
              <div className="absolute inset-x-0 bottom-0 p-6">
                <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-emerald-500/30 px-3.5 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md">
                  <Stethoscope className="size-3.5" />
                  {displaySpecialty}
                </span>
                <h1 className="text-2xl font-extrabold leading-snug tracking-tight text-white sm:text-3xl">
                  {displayName}
                </h1>
                <span
                  aria-hidden
                  className="mt-3 block h-[3px] w-10 rounded-full bg-emerald-400 transition-all duration-500 group-hover:w-20"
                />
              </div>
            </Link>
          </div>
        </aside>

        {/* ستون جزئیات */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          {/* هزینه ویزیت + دکمه رزرو */}
          <div
            className="dd-in relative isolate overflow-hidden rounded-[2rem] bg-[linear-gradient(115deg,#047857_0%,#10b981_55%,#6ee7b7_100%)] p-6 text-white shadow-[0_26px_50px_-26px_rgba(4,120,87,0.8)] sm:p-8"
            style={{ animationDelay: '100ms' }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 opacity-[0.18] [background-image:radial-gradient(rgba(255,255,255,0.9)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -top-16 end-0 -z-10 size-64 rounded-full bg-white/25 blur-3xl"
            />

            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="mb-2 inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.12em] text-white/80">
                  <Banknote className="size-4" />
                  {t('consultationFee')}
                </p>
                <p className="text-3xl font-black tracking-tight sm:text-4xl">
                  {formattedFee}{' '}
                  <span className="text-sm font-semibold text-white/80">{t('currency')}</span>
                </p>
              </div>

              <Link
                href={bookHref}
                className="group relative inline-flex h-12 w-fit shrink-0 items-center gap-4 overflow-hidden rounded-full bg-white ps-6 pe-1.5 text-xs font-bold text-slate-900 shadow-[0_14px_30px_-10px_rgba(4,60,40,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-10px_rgba(4,60,40,0.7)]"
              >
                {/* درخشش عبوری */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-emerald-200/60 transition-all duration-700 group-hover:left-[150%]"
                />
                <CalendarPlus className="relative size-4 text-emerald-600" />
                <span className="relative">{t('bookAppointment')}</span>
                <span className="relative grid size-9 place-items-center rounded-full bg-emerald-600 text-white transition-transform duration-300 group-hover:rotate-12">
                  <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                </span>
              </Link>
            </div>
          </div>

          {/* درباره داکتر */}
          {displayBio && (
            <section
              className="dd-in rounded-[2rem] border border-border/70 bg-card p-6 shadow-sm sm:p-8"
              style={{ animationDelay: '200ms' }}
            >
              <h2 className="mb-4 inline-flex flex-col gap-2 text-sm font-bold">
                {t('aboutDoctor')}
                <span aria-hidden className="h-[3px] w-8 rounded-full bg-emerald-500" />
              </h2>
              <p className="text-sm leading-7 text-muted-foreground">{displayBio}</p>
            </section>
          )}

          {/* ساعات کاری */}
          {workingHoursEntries.length > 0 && (
            <section
              className="dd-in rounded-[2rem] border border-border/70 bg-card p-6 shadow-sm sm:p-8"
              style={{ animationDelay: '300ms' }}
            >
              <div className="mb-5 flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/20">
                  <Clock className="size-5" />
                </span>
                <h2 className="inline-flex flex-col gap-2 text-sm font-bold">
                  {t('workingHours')}
                  <span aria-hidden className="h-[3px] w-8 rounded-full bg-emerald-500" />
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {workingHoursEntries.map(({ day, hours }) => (
                  <div
                    key={day}
                    className="group flex items-center justify-between rounded-2xl border border-border/60 bg-secondary/50 px-4 py-3 text-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-500/50 hover:bg-emerald-500/5 hover:shadow-[0_14px_28px_-16px] hover:shadow-emerald-500/50"
                  >
                    <span className="flex items-center gap-2 font-semibold">
                      <span
                        aria-hidden
                        className="size-1.5 rounded-full bg-emerald-500 transition-transform duration-300 group-hover:scale-150"
                      />
                      {t(`days.${day}`)}
                    </span>
                    <span dir="ltr" className="font-bold text-emerald-600">
                      {hours}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* نوار رزرو ثابت برای موبایل */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border/80 bg-background/90 p-3 backdrop-blur-xl lg:hidden">
        <Link
          href={bookHref}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-600 to-emerald-500 text-sm font-semibold text-white shadow-[0_12px_26px_-8px] shadow-emerald-600/60"
        >
          <CalendarPlus className="size-4" />
          <span>{t('bookAppointment')}</span>
        </Link>
      </div>
    </>
  );
}

export default function DoctorDetailsPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  return (
    <main className="relative isolate container mx-auto max-w-6xl px-4 py-10 pb-28 lg:pb-16">
      <Suspense fallback={<DoctorDetailsSkeleton />}>
        <DoctorDetailsContent params={params} />
      </Suspense>
    </main>
  );
}