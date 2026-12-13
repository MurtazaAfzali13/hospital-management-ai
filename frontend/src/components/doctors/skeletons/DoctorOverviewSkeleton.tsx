import React from "react";
import { Bone, SkeletonRoot } from "./DoctorSkeletonPrimitives";

const KPI_TINTs = [
  "bg-sky-50/90 border-sky-200/70 dark:bg-sky-950/30 dark:border-sky-800/50",
  "bg-emerald-50/90 border-emerald-200/70 dark:bg-emerald-950/30 dark:border-emerald-800/50",
  "bg-teal-50/90 border-teal-200/70 dark:bg-teal-950/30 dark:border-teal-800/50",
  "bg-amber-50/90 border-amber-200/70 dark:bg-amber-950/30 dark:border-amber-800/50",
] as const;

const BAR_HEIGHTS = ["45%", "70%", "55%", "85%", "40%", "65%", "50%"];

const ACTION_TINTs = [
  "bg-sky-50 dark:bg-sky-950/40",
  "bg-emerald-50 dark:bg-emerald-950/40",
  "bg-amber-50 dark:bg-amber-950/40",
  "bg-violet-50 dark:bg-violet-950/40",
] as const;

export function DoctorOverviewSkeleton() {
  return (
    <SkeletonRoot>
      {/* Header */}
      <div
        className="dds-in flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
        style={{ animationDelay: "40ms" }}
      >
        <div className="space-y-2.5">
          <Bone className="h-8 w-64 max-w-full rounded-xl sm:h-9 sm:w-80" />
          <Bone className="h-3.5 w-48 max-w-full rounded-full sm:w-72" />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 rounded-xl border border-border/70 bg-card p-1 shadow-xs">
            {Array.from({ length: 4 }).map((_, i) => (
              <Bone
                key={i}
                className={`h-7 rounded-lg ${i === 2 ? "w-16 bg-teal-500/25" : "w-12"}`}
              />
            ))}
          </div>
          <Bone className="hidden h-9 w-36 rounded-xl sm:block" />
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPI_TINTs.map((tint, i) => (
          <div
            key={tint}
            className={`dds-in flex items-center gap-4 rounded-2xl border p-5 shadow-xs ${tint}`}
            style={{ animationDelay: `${80 + i * 60}ms` }}
          >
            <Bone className="h-12 w-12 shrink-0 rounded-xl bg-emerald-500/15" />
            <div className="min-w-0 flex-1 space-y-2">
              <Bone className="h-3 w-24 rounded-full" />
              <Bone className="h-7 w-16 rounded-lg" />
              <Bone className="h-2.5 w-28 rounded-full" />
            </div>
          </div>
        ))}
      </div>

      {/* Charts + queue */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div
          className="dds-in rounded-2xl border border-border/70 bg-card p-5 shadow-xs lg:col-span-5"
          style={{ animationDelay: "280ms" }}
        >
          <div className="mb-4 flex items-center gap-2.5">
            <Bone className="h-9 w-9 rounded-xl" />
            <div className="space-y-1.5">
              <Bone className="h-4 w-28 rounded-full" />
              <Bone className="h-2.5 w-40 rounded-full" />
            </div>
          </div>
          <div className="flex h-64 items-end justify-between gap-2 px-1 pb-2">
            {BAR_HEIGHTS.map((height, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className="flex w-full items-end justify-center gap-1"
                  style={{ height }}
                >
                  <Bone
                    className="w-[42%] rounded-t-md bg-teal-500/25"
                    style={{ height: "100%" }}
                  />
                  <Bone
                    className="w-[42%] rounded-t-md bg-emerald-400/30"
                    style={{ height: "70%" }}
                  />
                </div>
                <Bone className="h-2 w-6 rounded-full" />
              </div>
            ))}
          </div>
        </div>

        <div
          className="dds-in rounded-2xl border border-border/70 bg-card p-5 shadow-xs lg:col-span-4"
          style={{ animationDelay: "340ms" }}
        >
          <div className="mb-4 space-y-1.5">
            <Bone className="h-4 w-36 rounded-full" />
            <Bone className="h-2.5 w-48 rounded-full" />
          </div>
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
            <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
              <div className="absolute inset-0 rounded-full border-[14px] border-emerald-500/15" />
              <div className="absolute inset-0 rounded-full border-[14px] border-transparent border-t-teal-500/35 border-e-sky-500/30" />
              <Bone className="h-8 w-12 rounded-lg" />
            </div>
            <div className="w-full flex-1 space-y-2.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Bone className="h-2.5 w-2.5 rounded-full" />
                  <Bone className="h-3 flex-1 rounded-full" />
                  <Bone className="h-3 w-8 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          className="dds-in rounded-2xl border border-border/70 bg-card p-5 shadow-xs lg:col-span-3"
          style={{ animationDelay: "400ms" }}
        >
          <div className="mb-4 flex items-center justify-between">
            <Bone className="h-4 w-28 rounded-full" />
            <Bone className="h-3 w-12 rounded-full" />
          </div>
          <div className="space-y-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-xl border border-border/50 bg-background/60 p-2.5"
              >
                <Bone className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-500/15" />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <Bone className="h-3 w-24 rounded-full" />
                  <Bone className="h-2.5 w-32 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent + revenue + quick actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div
          className="dds-in rounded-2xl border border-border/70 bg-card p-5 shadow-xs lg:col-span-5"
          style={{ animationDelay: "460ms" }}
        >
          <div className="mb-4 flex items-center justify-between">
            <Bone className="h-4 w-32 rounded-full" />
            <Bone className="h-3 w-14 rounded-full" />
          </div>
          <div className="space-y-0 divide-y divide-border/40">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 py-2.5">
                <Bone className="h-3.5 w-24 rounded-full" />
                <Bone className="h-3 flex-1 rounded-full" />
                <Bone className="h-5 w-16 rounded-full bg-emerald-500/15" />
              </div>
            ))}
          </div>
        </div>

        <div
          className="dds-in rounded-2xl border border-border/70 bg-card p-5 shadow-xs lg:col-span-4"
          style={{ animationDelay: "520ms" }}
        >
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <Bone className="h-4 w-28 rounded-full" />
              <Bone className="h-2.5 w-36 rounded-full" />
            </div>
            <Bone className="h-8 w-24 rounded-xl bg-emerald-500/20" />
          </div>
          <div className="relative h-48 overflow-hidden rounded-xl bg-emerald-500/5">
            <svg
              aria-hidden
              viewBox="0 0 320 160"
              className="absolute inset-0 h-full w-full text-emerald-500/25"
              preserveAspectRatio="none"
            >
              <path
                d="M0 120 C40 100, 80 130, 120 90 C160 50, 200 70, 240 45 C280 20, 300 55, 320 40 L320 160 L0 160 Z"
                fill="currentColor"
              />
            </svg>
            <Bone className="absolute inset-x-0 bottom-0 h-24 rounded-none bg-emerald-500/10" />
          </div>
        </div>

        <div
          className="dds-in rounded-2xl border border-border/70 bg-card p-5 shadow-xs lg:col-span-3"
          style={{ animationDelay: "580ms" }}
        >
          <Bone className="mb-4 h-4 w-28 rounded-full" />
          <div className="space-y-2.5">
            {ACTION_TINTs.map((tint, i) => (
              <div
                key={tint}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-3 ${tint}`}
              >
                <Bone className="h-8 w-8 shrink-0 rounded-lg bg-emerald-500/20" />
                <Bone className="h-3 flex-1 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </SkeletonRoot>
  );
}
