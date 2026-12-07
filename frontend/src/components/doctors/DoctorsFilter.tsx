'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Search, FilterX, X, Stethoscope, SearchX, Users } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DoctorCard } from './DoctorCard';
import type { DoctorWithProfile } from '@/types/database';

interface DoctorsFilterProps {
  doctors: DoctorWithProfile[];
}

export function DoctorsFilter({ doctors }: DoctorsFilterProps) {
  const locale = useLocale();
  const t = useTranslations('DoctorsPage');
  const isEn = locale === 'en';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('all');

  // استخراج لیست یکتای تخصص‌ها متناسب با زبان فعلی
  const specialties = useMemo(() => {
    const set = new Set<string>();
    doctors.forEach((doc) => {
      const spec = (isEn && doc.specialty_en) || doc.specialty;
      if (spec) set.add(spec);
    });
    return Array.from(set);
  }, [doctors, isEn]);

  // فیلتر کردن داکتران
  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return doctors.filter((doc) => {
      const displayName = (
        (isEn && doc.profiles.full_name_en) ||
        doc.profiles.full_name
      ).toLowerCase();
      const altName = (doc.profiles.full_name || '').toLowerCase();
      const displaySpecialty = (isEn && doc.specialty_en) || doc.specialty;

      const matchesSearch = !q || displayName.includes(q) || altName.includes(q);
      const matchesSpecialty =
        selectedSpecialty === 'all' || displaySpecialty === selectedSpecialty;

      return matchesSearch && matchesSpecialty;
    });
  }, [doctors, searchQuery, selectedSpecialty, isEn]);

  const handleReset = () => {
    setSearchQuery('');
    setSelectedSpecialty('all');
  };

  const hasActiveFilters = Boolean(searchQuery.trim() || selectedSpecialty !== 'all');

  const chipBase =
    'cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold transition-all duration-300';
  const chipActive =
    'border-transparent bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-[0_8px_18px_-6px] shadow-emerald-600/60';
  const chipIdle =
    'border-border/70 bg-background/70 text-muted-foreground hover:-translate-y-0.5 hover:border-emerald-500/60 hover:bg-emerald-500/10 hover:text-emerald-600';

  return (
    <div className="space-y-8">
      <style>{`
        @keyframes df-in {
          from { opacity: 0; transform: translateY(20px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .df-card { animation: df-in 0.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
        @media (prefers-reduced-motion: reduce) {
          .df-card { animation: none; }
        }
      `}</style>

      {/* کادر اصلی نوار جستجو و فیلتر */}
      <div className="relative isolate overflow-hidden rounded-[2rem] border border-emerald-500/20 bg-card/80 p-5 shadow-[0_24px_50px_-28px] shadow-emerald-600/40 backdrop-blur-xl sm:p-6">
        {/* خط نور سبز بالا و هاله‌ها */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-emerald-500 to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-16 end-0 -z-10 size-56 rounded-full bg-emerald-400/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-20 start-10 -z-10 size-56 rounded-full bg-teal-400/15 blur-3xl"
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* فیلد جستجو */}
          <div className="relative flex-1">
            <span className="pointer-events-none absolute top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-emerald-500/10 text-emerald-600 ltr:left-2 rtl:right-2">
              <Search className="size-4" />
            </span>
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="h-12 rounded-full border-border/70 bg-background/80 text-sm shadow-inner transition-all focus-visible:border-emerald-500 focus-visible:bg-background focus-visible:ring-4 focus-visible:ring-emerald-500/15 ltr:pl-13 ltr:pr-10 rtl:pl-10 rtl:pr-13"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-emerald-500/10 hover:text-emerald-600 ltr:right-3 rtl:left-3"
                aria-label="Clear search"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* دراپ‌داون تخصص‌ها */}
          <Select
            value={selectedSpecialty}
            onValueChange={(value) => setSelectedSpecialty(value ?? 'all')}
          >
            <SelectTrigger className="h-12 w-full rounded-full border-border/70 bg-background/80 text-sm shadow-inner transition-all hover:border-emerald-500/60 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 sm:w-64">
              <div className="flex items-center gap-2 truncate">
                <Stethoscope className="size-4 shrink-0 text-emerald-600" />
                <SelectValue placeholder={t('allSpecialties')} />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-2xl">
              <SelectItem value="all">{t('allSpecialties')}</SelectItem>
              {specialties.map((spec) => (
                <SelectItem key={spec} value={spec}>
                  {spec}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* دکمه پاک‌سازی فیلترها */}
          {hasActiveFilters && (
            <Button
              variant="outline"
              onClick={handleReset}
              className="h-12 cursor-pointer gap-2 rounded-full border-border/70 bg-background/80 px-5 text-muted-foreground transition-all hover:-translate-y-0.5 hover:border-rose-300 hover:bg-rose-500/10 hover:text-rose-600"
            >
              <FilterX className="size-4" />
              <span>{t('resetFilters')}</span>
            </Button>
          )}
        </div>

        {/* چیپ‌های انتخاب سریع تخصص */}
        {specialties.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border/60 pt-5">
            <button
              type="button"
              onClick={() => setSelectedSpecialty('all')}
              aria-pressed={selectedSpecialty === 'all'}
              className={`${chipBase} ${selectedSpecialty === 'all' ? chipActive : chipIdle}`}
            >
              {t('allSpecialties')}
            </button>

            {specialties.map((spec) => {
              const isSelected = selectedSpecialty === spec;
              return (
                <button
                  key={spec}
                  type="button"
                  onClick={() => setSelectedSpecialty(spec)}
                  aria-pressed={isSelected}
                  className={`${chipBase} ${isSelected ? chipActive : chipIdle}`}
                >
                  {spec}
                </button>
              );
            })}

            {/* شمارندهٔ نتایج */}
            <span className="ms-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-[11px] font-bold text-emerald-600 ring-1 ring-emerald-500/20">
              <Users className="size-3.5" />
              {filteredDoctors.length.toLocaleString(isEn ? 'en-US' : 'fa-IR')}
            </span>
          </div>
        )}
      </div>

      {/* گرید کارت‌های داکتران */}
      {filteredDoctors.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredDoctors.map((doctor, index) => (
            <div
              key={doctor.id}
              className="df-card"
              style={{ animationDelay: `${Math.min(index, 7) * 70}ms` }}
            >
              <DoctorCard doctor={doctor} />
            </div>
          ))}
        </div>
      ) : (
        <div className="relative isolate flex flex-col items-center justify-center overflow-hidden rounded-[2rem] border border-dashed border-emerald-500/30 bg-card/70 py-16 text-center shadow-sm backdrop-blur">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-16 left-1/2 -z-10 size-60 -translate-x-1/2 rounded-full bg-emerald-400/20 blur-3xl"
          />
          <div className="mb-4 grid size-16 place-items-center rounded-3xl bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/20">
            <SearchX className="size-8" />
          </div>
          <p className="mb-6 text-sm font-semibold text-muted-foreground">
            {t('noDoctorsFound')}
          </p>
          <Button
            onClick={handleReset}
            className="h-11 cursor-pointer rounded-full bg-gradient-to-r from-emerald-600 to-emerald-500 px-7 text-xs font-semibold text-white shadow-[0_12px_26px_-8px] shadow-emerald-600/60 transition-all hover:-translate-y-0.5 hover:opacity-95"
          >
            {t('resetFilters')}
          </Button>
        </div>
      )}
    </div>
  );
}