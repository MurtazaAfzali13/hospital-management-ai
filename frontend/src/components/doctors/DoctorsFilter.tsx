'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Search, FilterX, X, Stethoscope, SearchX } from 'lucide-react';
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

  return (
    <div className="space-y-8">
      {/* کادر اصلی نوار جستجو و فیلتر */}
      <div className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* فیلد جستجو */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 ltr:left-3.5 rtl:right-3.5" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="h-11 rounded-2xl border-slate-200 bg-slate-50/70 text-sm transition-colors focus-visible:border-teal-400 focus-visible:bg-white focus-visible:ring-teal-500/20 ltr:pl-10 ltr:pr-9 rtl:pl-9 rtl:pr-10"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 ltr:right-2.5 rtl:left-2.5"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* دراپ‌داون تخصص‌ها (با رفع خطای TypeScript) */}
          <Select
            value={selectedSpecialty}
            onValueChange={(value) => setSelectedSpecialty(value ?? 'all')}
          >
            <SelectTrigger className="h-11 w-full rounded-2xl border-slate-200 bg-slate-50/70 text-sm focus:border-teal-400 focus:ring-teal-500/20 sm:w-64">
              <div className="flex items-center gap-2 truncate">
                <Stethoscope className="h-4 w-4 shrink-0 text-teal-600" />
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
              className="h-11 gap-2 rounded-2xl border-slate-200 text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
            >
              <FilterX className="h-4 w-4" />
              <span>{t('resetFilters')}</span>
            </Button>
          )}
        </div>

        {/* چیپ‌های انتخاب سریع تخصص */}
        {specialties.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setSelectedSpecialty('all')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                selectedSpecialty === 'all'
                  ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
              }`}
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
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                    isSelected
                      ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                  }`}
                >
                  {spec}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* گرید کارت‌های داکتران */}
      {filteredDoctors.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredDoctors.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white py-16 text-center shadow-xs">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
            <SearchX className="h-7 w-7" />
          </div>
          <p className="mb-5 text-sm font-medium text-slate-600">{t('noDoctorsFound')}</p>
          <Button
            onClick={handleReset}
            className="rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 px-6 text-white hover:from-teal-600 hover:to-emerald-600"
          >
            {t('resetFilters')}
          </Button>
        </div>
      )}
    </div>
  );
}