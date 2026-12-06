import { Suspense } from 'react';
import { getTranslations } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import { DoctorsFilter } from '@/components/doctors/DoctorsFilter';
import { DoctorsPageSkeleton } from '@/components/doctors/DoctorsSkeleton';
import type { DoctorWithProfile } from '@/types/database';

async function DoctorsContent() {
  const t = await getTranslations('DoctorsPage');
  const supabase = await createClient();

  const { data: doctors, error } = await supabase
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
    .eq('is_active', true)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching doctors:', error.message);
  }

  const formattedDoctors = (doctors ?? []) as unknown as DoctorWithProfile[];

  return (
    <>
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">{t('title')}</h1>
        <p className="text-muted-foreground">{t('subtitle')}</p>
      </div>

      <DoctorsFilter doctors={formattedDoctors} />
    </>
  );
}

export default function DoctorsPage() {
  return (
    <main className="container mx-auto max-w-7xl px-4 py-10">
      <Suspense fallback={<DoctorsPageSkeleton />}>
        <DoctorsContent />
      </Suspense>
    </main>
  );
}