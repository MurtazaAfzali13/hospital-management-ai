'use client';

import type { PointerEvent } from 'react';
import { useLocale } from 'next-intl';
import { ArrowUpRight, Stethoscope } from 'lucide-react';
import { Link } from '@/i18n/routing';
import type { DoctorWithProfile } from '@/types/database';

export function DoctorCard({ doctor }: { doctor: DoctorWithProfile }) {
  const isEn = useLocale() === 'en';

  const name = (isEn && doctor.profiles.full_name_en) || doctor.profiles.full_name;
  const specialty = (isEn && doctor.specialty_en) || doctor.specialty;
  const bio = (isEn && doctor.bio_en) || doctor.bio;
  const avatar = doctor.profiles.avatar_url;
  const fee = doctor.consultation_fee;

  // نور دنبال‌کنندهٔ ماوس
  const move = (e: PointerEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
  };

  return (
    <Link
      href={`/doctors/${doctor.id}`}
      onPointerMove={move}
      className="group relative block h-full rounded-[2rem] bg-slate-200 p-px transition-all duration-500 hover:-translate-y-2 hover:bg-gradient-to-b hover:from-teal-400 hover:via-emerald-500/40 hover:to-sky-500 hover:shadow-[0_28px_55px_-22px_rgba(16,185,129,0.55)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400 motion-reduce:transform-none motion-reduce:transition-none dark:bg-white/10"
    >
      <article className="relative flex h-full flex-col overflow-hidden rounded-[calc(2rem-1px)] bg-white dark:bg-[#0a1428]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 [background:radial-gradient(260px_circle_at_var(--x)_var(--y),rgba(45,212,191,0.18),transparent_70%)] group-hover:opacity-100"
        />

        {/* عکس */}
        <div className="relative aspect-[11/12] overflow-hidden bg-slate-100 dark:bg-slate-900">
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatar}
              alt={name}
              loading="lazy"
              className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-110 motion-reduce:transform-none"
            />
          ) : (
            <span className="grid h-full place-items-center text-emerald-500">
              <Stethoscope className="size-16" />
            </span>
          )}
          {/* محو شدن نرم عکس داخل کارت در حالت تاریک */}
          <div aria-hidden className="absolute inset-x-0 bottom-0 hidden h-2/5 bg-gradient-to-t from-[#0a1428] to-transparent dark:block" />
        </div>

        {/* مشخصات */}
        <div className="relative flex flex-1 flex-col gap-3 p-6 dark:-mt-10">
          <span className="w-fit rounded-full bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-700 dark:border dark:border-teal-400/30 dark:bg-teal-950/80 dark:text-teal-300 dark:backdrop-blur">
            {specialty}
          </span>
          <h3 className="text-xl font-bold text-slate-900 transition-colors group-hover:text-teal-600 dark:text-white dark:group-hover:text-teal-300">
            {name}
          </h3>
          <p className="line-clamp-2 min-h-10 text-sm leading-5 text-slate-500 dark:text-slate-400">
            {bio}
          </p>

          <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-white/10">
            <p className="text-slate-900 dark:text-white">
              {fee != null && (
                <>
                  <strong className="text-2xl font-extrabold">
                    {Number(fee).toLocaleString(isEn ? 'en-US' : 'fa-AF')}
                  </strong>{' '}
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {isEn ? 'AFN' : 'افغانی'}
                  </span>
                </>
              )}
            </p>
            <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-teal-400 to-emerald-400 px-4 py-2.5 text-xs font-bold text-slate-950 transition-shadow duration-300 group-hover:shadow-[0_0_24px_rgba(45,212,191,0.7)]">
              {isEn ? 'View & Book' : 'مشاهده و رزرو'}
              <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:rotate-45 rtl:-scale-x-100" />
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}