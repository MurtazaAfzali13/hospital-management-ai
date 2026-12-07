/** استایل مشترک انیمیشن شیمر (درخشش سبز عبوری) */
function SkeletonStyles() {
  return (
    <style>{`
      @keyframes sk-shimmer {
        0%   { transform: translateX(-100%); }
        100% { transform: translateX(100%); }
      }
      @keyframes sk-in {
        from { opacity: 0; transform: translateY(16px) scale(0.98); }
        to   { opacity: 1; transform: translateY(0) scale(1); }
      }
      .sk-shimmer::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(
          90deg,
          transparent,
          rgba(16, 185, 129, 0.18),
          transparent
        );
        animation: sk-shimmer 1.8s ease-in-out infinite;
      }
      [dir="rtl"] .sk-shimmer::after { animation-direction: reverse; }
      .sk-in { animation: sk-in 0.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
      @media (prefers-reduced-motion: reduce) {
        .sk-shimmer::after, .sk-in { animation: none; }
      }
    `}</style>
  );
}

/** بلوک پایه اسکلتون با شیمر سبز */
function Bone({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`sk-shimmer relative overflow-hidden bg-emerald-500/10 ${className}`}
    />
  );
}

export function DoctorCardSkeleton({ index = 0 }: { index?: number }) {
  return (
    <div
      role="status"
      aria-busy="true"
      className="sk-in group relative isolate flex flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <SkeletonStyles />

      {/* اسکلتون عکس پرتره بالای کارت */}
      <div className="relative aspect-[4/4.4] w-full overflow-hidden bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-teal-500/10">
        <div className="sk-shimmer absolute inset-0 overflow-hidden" aria-hidden />

        {/* بج تخصص روی عکس */}
        <Bone className="absolute start-4 top-4 h-7 w-28 rounded-full bg-white/40 backdrop-blur-md" />

        {/* دایرهٔ سر و شانه‌ی نمادین */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 flex flex-col items-center opacity-60"
        >
          <div className="size-20 rounded-full bg-emerald-500/15" />
          <div className="-mb-10 mt-2 h-28 w-44 rounded-t-[4rem] bg-emerald-500/15" />
        </div>

        {/* نشان کوچک گوشه */}
        <Bone className="absolute end-4 top-4 size-9 rounded-full bg-white/40" />
      </div>

      {/* اسکلتون بخش اطلاعات پایین کارت */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-3">
          {/* نام داکتر */}
          <Bone className="h-6 w-3/4 rounded-lg" />

          {/* خط رنگی زیر نام */}
          <div aria-hidden className="h-[3px] w-8 rounded-full bg-emerald-500/40" />

          {/* ردیف توضیح کوتاه + فیس ویزیت */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <Bone className="h-4 w-1/2 rounded-md" />
            <Bone className="h-6 w-20 rounded-full bg-emerald-500/20" />
          </div>
        </div>

        {/* دکمه کپسولی پایین کارت */}
        <div className="mt-5 flex items-center justify-between gap-3">
          <Bone className="h-11 flex-1 rounded-full bg-emerald-500/20" />
          <Bone className="size-11 shrink-0 rounded-full bg-emerald-500/30" />
        </div>
      </div>
    </div>
  );
}

export function DoctorsPageSkeleton() {
  return (
    <div className="space-y-8" role="status" aria-busy="true">
      <SkeletonStyles />

      {/* اسکلتون عنوان و زیرعنوان صفحه */}
      <div className="space-y-3">
        <Bone className="h-6 w-32 rounded-full" />
        <Bone className="h-10 w-72 rounded-xl" />
        <Bone className="h-5 w-full max-w-md rounded-lg" />
      </div>

      {/* اسکلتون کادر جستجو و فیلتر */}
      <div className="relative isolate overflow-hidden rounded-[2rem] border border-emerald-500/20 bg-card/80 p-5 shadow-[0_24px_50px_-28px] shadow-emerald-600/40 backdrop-blur-xl sm:p-6">
        {/* خط نور سبز بالا و هاله */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-emerald-500 to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-16 end-0 -z-10 size-56 rounded-full bg-emerald-400/20 blur-3xl"
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Bone className="h-12 flex-1 rounded-full" />
          <Bone className="h-12 w-full rounded-full sm:w-64" />
        </div>

        {/* اسکلتون چیپ‌های انتخاب سریع تخصص */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border/60 pt-5">
          <Bone className="h-8 w-24 rounded-full bg-emerald-500/30" />
          <Bone className="h-8 w-28 rounded-full" />
          <Bone className="h-8 w-20 rounded-full" />
          <Bone className="h-8 w-32 rounded-full" />
          <Bone className="h-8 w-24 rounded-full" />
          <Bone className="ms-auto h-8 w-14 rounded-full bg-emerald-500/20" />
        </div>
      </div>

      {/* گرید ۴ ستونه اسکلتون کارت‌ها */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <DoctorCardSkeleton key={i} index={i} />
        ))}
      </div>
    </div>
  );
}