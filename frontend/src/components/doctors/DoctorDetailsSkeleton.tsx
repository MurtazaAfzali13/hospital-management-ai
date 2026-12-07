/** استایل مشترک شیمر سبز (درخشش عبوری) */
function SkeletonStyles() {
  return (
    <style>{`
      @keyframes dds-shimmer {
        0%   { transform: translateX(-100%); }
        100% { transform: translateX(100%); }
      }
      @keyframes dds-in {
        from { opacity: 0; transform: translateY(22px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      @keyframes dds-drift {
        0%, 100% { transform: translate(0, 0); }
        50%      { transform: translate(24px, -18px); }
      }
      .dds-shimmer::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(
          90deg,
          transparent,
          rgba(16, 185, 129, 0.2),
          transparent
        );
        animation: dds-shimmer 1.8s ease-in-out infinite;
      }
      .dds-shimmer-light::after {
        background: linear-gradient(
          90deg,
          transparent,
          rgba(255, 255, 255, 0.35),
          transparent
        );
      }
      [dir="rtl"] .dds-shimmer::after { animation-direction: reverse; }
      .dds-in    { animation: dds-in 0.7s cubic-bezier(0.22, 1, 0.36, 1) both; }
      .dds-drift { animation: dds-drift 9s ease-in-out infinite; }
      @media (prefers-reduced-motion: reduce) {
        .dds-shimmer::after, .dds-in, .dds-drift { animation: none; }
      }
    `}</style>
  );
}

/** بلوک پایه با شیمر سبز */
function Bone({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`dds-shimmer relative overflow-hidden bg-emerald-500/10 ${className}`}
    />
  );
}

/** بلوک پایه با شیمر سفید (برای روی پس‌زمینهٔ رنگی) */
function BoneLight({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`dds-shimmer dds-shimmer-light relative overflow-hidden bg-white/25 ${className}`}
    />
  );
}

export function DoctorDetailsSkeleton() {
  return (
    <div role="status" aria-busy="true">
      <SkeletonStyles />

      {/* پس‌زمینه تزئینی (همان صفحهٔ اصلی) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="dds-drift absolute -top-28 start-[6%] size-[420px] rounded-full bg-emerald-400/20 blur-[120px]" />
        <div className="absolute -bottom-32 end-[4%] size-[460px] rounded-full bg-teal-400/15 blur-[140px]" />
        <div className="absolute inset-0 opacity-50 [background-image:linear-gradient(to_right,rgba(120,120,140,0.10)_1px,transparent_1px),linear-gradient(to_bottom,rgba(120,120,140,0.10)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      </div>

      {/* دکمهٔ بازگشت */}
      <div className="dds-in mb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-background/70 py-1.5 pe-4 ps-1.5 backdrop-blur">
          <Bone className="size-7 rounded-full bg-emerald-500/20" />
          <Bone className="h-3.5 w-24 rounded-full" />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* ستون عکس */}
        <aside className="dds-in lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <div className="relative isolate aspect-[4/5] overflow-hidden rounded-[2rem] border border-border/70 bg-gradient-to-br from-emerald-500/15 via-emerald-500/5 to-teal-500/15 shadow-[0_30px_60px_-30px] shadow-emerald-600/40">
              <div className="dds-shimmer absolute inset-0 overflow-hidden" aria-hidden />

              {/* سر و شانهٔ نمادین */}
              <div
                aria-hidden
                className="absolute inset-x-0 bottom-24 flex flex-col items-center opacity-70"
              >
                <div className="size-28 rounded-full bg-emerald-500/15" />
                <div className="mt-3 h-40 w-64 rounded-t-[5rem] bg-emerald-500/15" />
              </div>

              {/* گرادیان پایین عکس */}
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"
              />

              {/* نشان زوم گوشه */}
              <BoneLight className="absolute end-4 top-4 size-11 rounded-full" />

              {/* بج تخصص + نام + خط رنگی */}
              <div className="absolute inset-x-0 bottom-0 space-y-3 p-6">
                <BoneLight className="h-7 w-32 rounded-full" />
                <BoneLight className="h-8 w-3/4 rounded-xl" />
                <div aria-hidden className="h-[3px] w-10 rounded-full bg-emerald-400/70" />
              </div>
            </div>
          </div>
        </aside>

        {/* ستون جزئیات */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          {/* کارت هزینه و رزرو */}
          <div
            className="dds-in relative isolate overflow-hidden rounded-[2rem] bg-[linear-gradient(115deg,#047857_0%,#10b981_55%,#6ee7b7_100%)] p-6 shadow-[0_26px_50px_-26px_rgba(4,120,87,0.8)] sm:p-8"
            style={{ animationDelay: '100ms' }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 opacity-[0.18] [background-image:radial-gradient(rgba(255,255,255,0.9)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -top-16 end-0 -z-10 size-64 rounded-full bg-white/25 blur-3xl"
            />

            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-3">
                <BoneLight className="h-3.5 w-28 rounded-full" />
                <BoneLight className="h-10 w-44 rounded-xl" />
              </div>

              {/* دکمهٔ رزرو */}
              <div className="relative h-12 w-full overflow-hidden rounded-full bg-white/90 sm:w-56">
                <Bone className="absolute inset-0 rounded-full bg-white/60" />
                <div
                  aria-hidden
                  className="absolute end-1.5 top-1/2 size-9 -translate-y-1/2 rounded-full bg-emerald-600/80"
                />
              </div>
            </div>
          </div>

          {/* کارت درباره */}
          <section
            className="dds-in rounded-[2rem] border border-border/70 bg-card p-6 shadow-sm sm:p-8"
            style={{ animationDelay: '200ms' }}
          >
            <div className="mb-5 space-y-2">
              <Bone className="h-4 w-28 rounded-full" />
              <div aria-hidden className="h-[3px] w-8 rounded-full bg-emerald-500/50" />
            </div>
            <div className="space-y-3">
              <Bone className="h-3.5 w-full rounded-full" />
              <Bone className="h-3.5 w-full rounded-full" />
              <Bone className="h-3.5 w-11/12 rounded-full" />
              <Bone className="h-3.5 w-2/3 rounded-full" />
            </div>
          </section>

          {/* کارت ساعات کاری */}
          <section
            className="dds-in rounded-[2rem] border border-border/70 bg-card p-6 shadow-sm sm:p-8"
            style={{ animationDelay: '300ms' }}
          >
            <div className="mb-5 flex items-center gap-3">
              <Bone className="size-11 rounded-2xl bg-emerald-500/15 ring-1 ring-emerald-500/20" />
              <div className="space-y-2">
                <Bone className="h-4 w-32 rounded-full" />
                <div aria-hidden className="h-[3px] w-8 rounded-full bg-emerald-500/50" />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-2xl border border-border/60 bg-secondary/50 px-4 py-3"
                >
                  <div className="flex items-center gap-2">
                    <span aria-hidden className="size-1.5 rounded-full bg-emerald-500/50" />
                    <Bone className="h-3.5 w-16 rounded-full" />
                  </div>
                  <Bone className="h-3.5 w-24 rounded-full bg-emerald-500/20" />
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* نوار رزرو ثابت موبایل */}
      <div
        aria-hidden
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border/80 bg-background/90 p-3 backdrop-blur-xl lg:hidden"
      >
        <Bone className="h-12 w-full rounded-full bg-emerald-500/25" />
      </div>
    </div>
  );
}