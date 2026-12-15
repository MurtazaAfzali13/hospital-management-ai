import React from "react";
import { Bone, SkeletonCountLine, SkeletonPagination, SkeletonRoot } from "./DoctorSkeletonPrimitives";

export function DoctorAppointmentsSkeleton() {
  return (
    <SkeletonRoot>
      <div className="dds-in flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between" style={{ animationDelay: "40ms" }}>
        <div className="space-y-2">
          <Bone className="h-6 w-14 rounded-full" />{/* reserves the "Live" badge row */}
          <Bone className="h-7 w-56 max-w-full rounded-xl sm:h-8 sm:w-72" />
          <Bone className="h-3.5 w-64 max-w-full rounded-full sm:w-96" />
        </div>
        <Bone className="h-10 w-full rounded-xl sm:w-72" />
      </div>

      <div className="dds-in flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-xs md:flex-row md:items-center md:justify-between" style={{ animationDelay: "100ms" }}>
        <div className="flex flex-wrap items-center gap-1.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <Bone key={`date-${i}`} className={`h-8 rounded-xl ${i === 0 ? "w-16 bg-teal-500/25" : "w-16"}`} />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Bone key={`status-${i}`} className="h-7 w-20 rounded-lg" />
          ))}
        </div>
      </div>

      <SkeletonCountLine />

      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="dds-in flex flex-col gap-4 rounded-2xl border border-border/70 bg-card p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between" style={{ animationDelay: `${160 + i * 70}ms` }}>
            <div className="flex items-start gap-4">
              <div className="flex min-w-[68px] flex-col items-center justify-center rounded-xl bg-teal-50 px-3 py-2 dark:bg-teal-950/50">
                <Bone className="h-3 w-12 rounded-full bg-teal-500/20" />
                <Bone className="mt-1.5 h-4 w-10 rounded-md" />
              </div>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Bone className="h-5 w-36 rounded-lg" />
                  <Bone className="h-5 w-20 rounded-full bg-amber-500/15" />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Bone className="h-3 w-28 rounded-full" />
                  <Bone className="h-3 w-24 rounded-full" />
                </div>
                <Bone className="h-3 w-48 max-w-full rounded-full" />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 lg:justify-end">
              <Bone className="h-8 w-28 rounded-xl bg-amber-500/15" />
              <Bone className="h-8 w-24 rounded-xl bg-sky-500/20" />
              <Bone className="h-8 w-28 rounded-xl bg-teal-500/15" />
            </div>
          </div>
        ))}
      </div>

      <SkeletonPagination />
    </SkeletonRoot>
  );
}
