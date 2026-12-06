'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { X, ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/routing';

interface DoctorImageModalProps {
  doctorId: string;
  imageUrl: string;
  doctorName: string;
  specialty: string;
  isModal?: boolean;
  isEn?: boolean;
}

export function DoctorImageModal({
  doctorId,
  imageUrl,
  doctorName,
  specialty,
  isModal = true,
  isEn = false,
}: DoctorImageModalProps) {
  const router = useRouter();

  // بستن مودال با کلید ESC
  useEffect(() => {
    if (!isModal) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') router.back();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isModal, router]);

  // جلوگیری از اسکرول پس‌زمینه هنگام باز بودن مودال
  useEffect(() => {
    if (!isModal) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isModal]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isModal && e.target === e.currentTarget) {
      router.back();
    }
  };

  // حالت صفحه مستقل (وقتی کاربر رفرش کند یا مستقیم وارد /image شود)
  if (!isModal) {
    return (
      <div className="container mx-auto flex min-h-[75vh] max-w-4xl flex-col items-center justify-center px-4 py-10">
        <div className="mb-6 w-full">
          <Link
            href={`/doctors/${doctorId}`}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            {isEn ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
            <span>{isEn ? 'Back to Doctor Profile' : 'بازگشت به پروفایل داکتر'}</span>
          </Link>
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-3 shadow-lg">
          <Image
            src={imageUrl}
            alt={doctorName}
            width={1000}
            height={1000}
            quality={90}
            priority
            className="max-h-[75vh] w-auto rounded-2xl object-contain"
          />
          <div className="mt-3 text-center">
            <h1 className="text-lg font-bold text-slate-900">{doctorName}</h1>
            <p className="text-sm text-teal-600">{specialty}</p>
          </div>
        </div>
      </div>
    );
  }

  // حالت پاپ‌آپ (Intercepting Modal)
  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label={doctorName}
    >
      {/* دکمه بستن */}
      <button
        type="button"
        onClick={() => router.back()}
        aria-label="Close"
        className="absolute top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/30 ltr:right-5 rtl:left-5"
      >
        <X className="h-5 w-5" />
      </button>

      {/* کادر تصویر */}
      <div className="relative flex max-h-[90vh] max-w-4xl flex-col items-center">
        <Image
          src={imageUrl}
          alt={doctorName}
          width={1200}
          height={1200}
          quality={90}
          priority
          className="max-h-[80vh] w-auto rounded-2xl object-contain shadow-2xl"
        />

        {/* کپشن نام و تخصص داکتر */}
        <div className="mt-4 rounded-full bg-black/60 px-6 py-2 text-center text-white backdrop-blur-md">
          <p className="text-sm font-bold">{doctorName}</p>
          <p className="text-xs text-teal-300">{specialty}</p>
        </div>
      </div>
    </div>
  );
}