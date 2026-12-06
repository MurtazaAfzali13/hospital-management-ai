import { DoctorsPageSkeleton } from '@/components/doctors/DoctorsSkeleton';

export default function Loading() {
  return (
    <main className="container mx-auto max-w-7xl px-4 py-10">
      <DoctorsPageSkeleton />
    </main>
  );
}