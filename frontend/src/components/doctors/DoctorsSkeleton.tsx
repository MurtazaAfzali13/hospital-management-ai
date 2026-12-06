export function DoctorCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
      {/* اسکلتون عکس پرتره بالای کارت */}
      <div className="relative aspect-[4/4.4] w-full animate-pulse bg-gradient-to-br from-slate-100 via-slate-200/70 to-slate-100" />

      {/* اسکلتون بخش اطلاعات پایین کارت */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-3">
          {/* بج تخصص */}
          <div className="h-6 w-24 animate-pulse rounded-full bg-teal-50/90" />

          {/* نام داکتر */}
          <div className="h-6 w-3/4 animate-pulse rounded-lg bg-slate-200/80" />

          {/* ردیف توضیح کوتاه + فیس ویزیت */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="h-4 w-1/2 animate-pulse rounded-md bg-slate-100" />
            <div className="h-5 w-16 animate-pulse rounded-md bg-slate-200/80" />
          </div>
        </div>

        {/* دکمه کپسولی پایین کارت */}
        <div className="mt-5">
          <div className="h-10 w-full animate-pulse rounded-full bg-gradient-to-r from-teal-100 via-emerald-100 to-teal-100" />
        </div>
      </div>
    </div>
  );
}

export function DoctorsPageSkeleton() {
  return (
    <div className="space-y-8">
      {/* اسکلتون عنوان و زیرعنوان صفحه */}
      <div className="space-y-2.5">
        <div className="h-9 w-64 animate-pulse rounded-xl bg-slate-200/80" />
        <div className="h-5 w-full max-w-md animate-pulse rounded-lg bg-slate-100" />
      </div>

      {/* اسکلتون کادر جستجو و فیلتر */}
      <div className="space-y-4 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="h-11 flex-1 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-11 w-full animate-pulse rounded-2xl bg-slate-100 sm:w-64" />
        </div>

        {/* اسکلتون چیپ‌های انتخاب سریع تخصص */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <div className="h-7 w-24 animate-pulse rounded-full bg-teal-100/80" />
          <div className="h-7 w-28 animate-pulse rounded-full bg-slate-100" />
          <div className="h-7 w-20 animate-pulse rounded-full bg-slate-100" />
          <div className="h-7 w-32 animate-pulse rounded-full bg-slate-100" />
          <div className="h-7 w-24 animate-pulse rounded-full bg-slate-100" />
        </div>
      </div>

      {/* گرید ۴ ستونه اسکلتون کارت‌ها */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <DoctorCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}