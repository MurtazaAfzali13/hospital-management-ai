'use client';

import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import type { DoctorWithProfile } from '@/types/database';

interface DoctorCardProps {
  doctor: DoctorWithProfile;
}

export function DoctorCard({ doctor }: DoctorCardProps) {
  const locale = useLocale();
  const t = useTranslations('DoctorsPage');
  const isEn = locale === 'en';

  const displayName = (isEn && doctor.profiles.full_name_en) || doctor.profiles.full_name;
  const displaySpecialty = (isEn && doctor.specialty_en) || doctor.specialty;
  const displayBio = (isEn && doctor.bio_en) || doctor.bio;

  return (
    <Link
      href={`/doctors/${doctor.id}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      {/* بخش عکس پرتره کامل بالای کارت */}
      <div className="relative aspect-[4/4.4] w-full overflow-hidden bg-slate-100">
        <Image
          src={doctor.profiles.avatar_url || '/images/doctors/doctor-1.webp'}
          alt={displayName}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      {/* بخش اطلاعات پایین کارت با پس‌زمینه سفید */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-2.5">
          {/* بج تخصص */}
          <span className="inline-block rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700">
            {displaySpecialty}
          </span>

          {/* نام داکتر */}
          <h3 className="truncate text-lg font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
            {displayName}
          </h3>

          {/* توضیح کوتاه + فیس ویزیت */}
          <div className="flex items-center justify-between gap-2 pt-1 text-sm">
            <span className="truncate text-xs text-slate-500">
              {displayBio ? displayBio : t('consultationFee')}
            </span>
            <span className="shrink-0 font-bold text-slate-900">
              {doctor.consultation_fee.toLocaleString(isEn ? 'en-US' : 'fa-IR')}{' '}
              <span className="text-xs font-normal text-slate-500">{t('currency')}</span>
            </span>
          </div>
        </div>

        {/* دکمه کپسولی گرادیانتی */}
        <div className="mt-5">
          <div className="flex w-full items-center justify-center rounded-full bg-gradient-to-r from-teal-400 to-emerald-400 px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition-all duration-300 group-hover:from-teal-500 group-hover:to-emerald-500 group-hover:text-white">
            {t('viewAndBook')}
          </div>
        </div>
      </div>
    </Link>
  );
}