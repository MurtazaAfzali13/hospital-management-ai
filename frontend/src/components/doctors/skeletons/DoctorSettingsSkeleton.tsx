import React from "react";
import { Bone, BoneLight, SkeletonRoot } from "./DoctorSkeletonPrimitives";

export function DoctorSettingsSkeleton() {
  return (
    <SkeletonRoot className="mx-auto max-w-3xl">
      <div className="dds-in space-y-2" style={{ animationDelay: "40ms" }}>
        <Bone className="h-7 w-48 max-w-full rounded-xl sm:h-8 sm:w-56" />
        <Bone className="h-3.5 w-72 max-w-full rounded-full sm:w-96" />
      </div>

      <div
        className="dds-in relative isolate overflow-hidden rounded-2xl bg-[linear-gradient(115deg,#047857_0%,#10b981_55%,#6ee7b7_100%)] p-5 shadow-xs sm:p-6"
        style={{ animationDelay: "100ms" }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -top-12 end-0 size-48 rounded-full bg-white/20 blur-3xl"
        />
        <div className="relative flex flex-col items-center gap-3 sm:flex-row sm:text-start">
          <BoneLight className="h-16 w-16 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <BoneLight className="mx-auto h-5 w-40 rounded-lg sm:mx-0" />
            <BoneLight className="mx-auto h-3 w-48 rounded-full sm:mx-0" />
            <BoneLight className="mx-auto h-5 w-28 rounded-full sm:mx-0" />
          </div>
        </div>
      </div>

      <div
        className="dds-in space-y-5 rounded-2xl border border-border/70 bg-card p-5 shadow-xs sm:p-6"
        style={{ animationDelay: "180ms" }}
      >
        <div className="flex items-center gap-2">
          <Bone className="h-9 w-9 rounded-xl bg-teal-500/15" />
          <div className="space-y-1.5">
            <Bone className="h-4 w-32 rounded-full" />
            <Bone className="h-2.5 w-48 rounded-full" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Bone className="h-3 w-32 rounded-full" />
            <Bone className="h-10 w-full rounded-xl" />
            <Bone className="h-2.5 w-48 rounded-full" />
          </div>

          <div className="space-y-1.5">
            <Bone className="h-3 w-28 rounded-full" />
            <div className="flex h-10 items-center justify-between rounded-xl border border-border/70 bg-muted/40 px-3">
              <Bone className="h-3 w-36 rounded-full" />
              <Bone className="h-6 w-11 rounded-full bg-emerald-500/25" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Bone className="h-3 w-36 rounded-full" />
            <Bone className="h-10 w-full rounded-xl" />
          </div>

          <div className="space-y-1.5">
            <Bone className="h-3 w-32 rounded-full" />
            <Bone className="h-10 w-full rounded-xl" />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Bone className="h-3 w-40 rounded-full" />
            <Bone className="h-28 w-full rounded-xl" />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Bone className="h-3 w-36 rounded-full" />
            <Bone className="h-28 w-full rounded-xl" />
          </div>
        </div>

        <Bone className="h-10 w-full rounded-xl bg-teal-500/25 sm:w-40" />
      </div>
    </SkeletonRoot>
  );
}
