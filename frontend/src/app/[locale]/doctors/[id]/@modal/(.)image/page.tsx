import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { DoctorImageModal } from '@/components/doctors/DoctorImageModal';
import type { DoctorWithProfile } from '@/types/database';

export default async function DoctorImageInterceptedPage({
  params,
}: {
  params: Promise<{ id: string; locale: string }>;
}) {
  const { id, locale } = await params;
  const isEn = locale === 'en';
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('doctors')
    .select(`
      id,
      specialty,
      specialty_en,
      profiles!inner (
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

  return (
    <DoctorImageModal
      doctorId={doctor.id}
      imageUrl={doctor.profiles.avatar_url || '/images/doctors/doctor-1.webp'}
      doctorName={displayName}
      specialty={displaySpecialty}
      isModal={true}
      isEn={isEn}
    />
  );
}