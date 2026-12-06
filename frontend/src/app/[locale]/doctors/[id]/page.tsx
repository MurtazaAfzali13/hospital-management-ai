import { Suspense } from 'react';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CalendarPlus,
  Clock,
  Stethoscope,
  ZoomIn,
} from 'lucide-react';
import { Link } from '@/i18n/routing';
import { createClient } from '@/lib/supabase/server';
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

  const { data, error } = await supabase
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
    .single();

  if (error || !data) {
    notFound();
  }

  const doctor = data as unknown as DoctorWithProfile;
  const displayName = (isEn && doctor.profiles.full_name_en) || doctor.profiles.full_name;
  const displaySpecialty = (isEn && doctor.specialty_en) || doctor.specialty;
  const displayBio = (isEn && doctor.bio_en) || doctor.bio;

  const workingHoursEntries = doctor.working_hours
    ? DAY_ORDER.filter((day) => doctor.working_hours?.[day]).map((day) => ({
        day,
        hours: doctor.working_hours![day]!,
      }))
    : [];

  return (
    <>
      <div className="mb-6">
        <Link
          href="/doctors"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          {isEn ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
          <span>{t('backToDoctors')}</span>
        </Link>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* عکس پرتره داکتر (کلیک‌پذیر برای باز شدن در مودال) */}
          <Link
            href={`/doctors/${doctor.id}/image`}
            className="group relative block min-h-[340px] cursor-zoom-in overflow-hidden bg-slate-100 md:col-span-5"
          >
            <Image
              src={doctor.profiles.avatar_url || '/images/doctors/doctor-1.webp'}
              alt={displayName}
              fill
              sizes="(max-width: 768px) 100vw, 40vw"
              className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
              priority
            />
            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/0 transition-colors duration-300 group-hover:bg-slate-900/20">
              <span className="flex h-11 w-11 scale-90 items-center justify-center rounded-full bg-white/90 text-slate-900 opacity-0 shadow-md transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
                <ZoomIn className="h-5 w-5" />
              </span>
            </div>
          </Link>

          {/* جزئیات کامل داکتر */}
          <div className="flex flex-col justify-between space-y-6 p-6 md:col-span-7 md:p-8">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3.5 py-1.5 text-xs font-medium text-teal-700">
                <Stethoscope className="h-3.5 w-3.5" />
                {displaySpecialty}
              </span>

              <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">{displayName}</h1>

              <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
                <Banknote className="h-4 w-4" />
                <span>
                  {t('consultationFee')}:{' '}
                  {doctor.consultation_fee.toLocaleString(isEn ? 'en-US' : 'fa-IR')} {t('currency')}
                </span>
              </div>

              {displayBio && (
                <div className="space-y-1.5 pt-2">
                  <h2 className="text-sm font-semibold text-slate-900">{t('aboutDoctor')}</h2>
                  <p className="text-sm leading-relaxed text-slate-600">{displayBio}</p>
                </div>
              )}

              {workingHoursEntries.length > 0 && (
                <div className="space-y-3 rounded-2xl bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <Clock className="h-4 w-4 text-teal-600" />
                    <span>{t('workingHours')}</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {workingHoursEntries.map(({ day, hours }) => (
                      <div
                        key={day}
                        className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs shadow-xs"
                      >
                        <span className="font-medium text-slate-700">{t(`days.${day}`)}</span>
                        <span dir="ltr" className="font-medium text-slate-900">
                          {hours}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2">
              <Link
                href={`/doctors/${doctor.id}/book`}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 px-6 py-3 text-sm font-semibold text-white shadow-md transition-all hover:from-teal-600 hover:to-emerald-600"
              >
                <CalendarPlus className="h-4 w-4" />
                <span>{t('bookAppointment')}</span>
              </Link>
            </div>
          </div>
        </div>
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
    <main className="container mx-auto max-w-5xl px-4 py-10">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-slate-100" />}>
        <DoctorDetailsContent params={params} />
      </Suspense>
    </main>
  );
}