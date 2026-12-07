import { DoctorDetailsSkeleton } from '@/components/doctors/DoctorDetailsSkeleton';

export default function Loading() {
  return (
    <main className="relative isolate container mx-auto max-w-6xl px-4 py-10 pb-28 lg:pb-16">
      <DoctorDetailsSkeleton />
    </main>
  );
}