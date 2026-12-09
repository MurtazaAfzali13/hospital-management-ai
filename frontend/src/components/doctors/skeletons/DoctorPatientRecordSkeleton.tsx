import React from "react";
import { Bone, SkeletonRoot } from "./DoctorSkeletonPrimitives";

export function DoctorPatientRecordSkeleton() {
  return (
    <SkeletonRoot>
      <div className="dds-in" style={{ animationDelay: "30ms" }}>
        <Bone className="h-8 w-36 rounded-xl" />
      </div>

      <div
        className="dds-in rounded-2xl border border-border/70 bg-card p-5 shadow-xs sm:p-6"
        style={{ animationDelay: "80ms" }}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Bone className="h-16 w-16 shrink-0 rounded-full bg-teal-500/15" />
          <div className="min-w-0 flex-1 space-y-2.5">
            <Bone className="h-7 w-48 max-w-full rounded-xl" />
            <div className="flex flex-wrap items-center gap-3">
              <Bone className="h-3 w-24 rounded-full" />
              <Bone className="h-3 w-28 rounded-full" />
              <Bone className="h-3 w-32 rounded-full" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* New record form */}
        <div
          className="dds-in space-y-5 rounded-2xl border border-border/70 bg-card p-5 shadow-xs xl:col-span-5"
          style={{ animationDelay: "140ms" }}
        >
          <div className="flex items-center gap-2">
            <Bone className="h-9 w-9 rounded-xl bg-teal-500/15" />
            <div className="space-y-1.5">
              <Bone className="h-4 w-32 rounded-full" />
              <Bone className="h-2.5 w-44 rounded-full" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Bone className="h-3 w-20 rounded-full" />
            <Bone className="h-20 w-full rounded-xl" />
          </div>
          <div className="space-y-1.5">
            <Bone className="h-3 w-24 rounded-full" />
            <Bone className="h-16 w-full rounded-xl" />
          </div>
          <div className="space-y-1.5">
            <Bone className="h-3 w-28 rounded-full" />
            <Bone className="h-20 w-full rounded-xl" />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Bone className="h-4 w-36 rounded-full" />
              <Bone className="h-8 w-28 rounded-xl" />
            </div>
            {Array.from({ length: 2 }).map((_, i) => (
              <div
                key={i}
                className="space-y-2.5 rounded-xl border border-border/60 bg-muted/30 p-3"
              >
                <Bone className="h-3 w-28 rounded-full bg-teal-500/15" />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <Bone className="h-8 rounded-xl sm:col-span-2" />
                  <Bone className="h-8 rounded-xl" />
                  <Bone className="h-8 rounded-xl" />
                  <Bone className="h-8 rounded-xl" />
                  <Bone className="h-8 rounded-xl" />
                </div>
              </div>
            ))}
          </div>

          <Bone className="h-10 w-full rounded-xl bg-teal-500/25" />
        </div>

        {/* History cards */}
        <div className="space-y-4 xl:col-span-7">
          <div
            className="dds-in flex items-center justify-between"
            style={{ animationDelay: "180ms" }}
          >
            <Bone className="h-4 w-32 rounded-full" />
            <Bone className="h-3 w-20 rounded-full" />
          </div>

          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="dds-in rounded-2xl border border-border/70 bg-card p-5 shadow-xs"
              style={{ animationDelay: `${220 + i * 80}ms` }}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <Bone className="h-4 w-40 rounded-lg" />
                <Bone className="h-3 w-28 rounded-full" />
              </div>
              <div className="space-y-2 rounded-xl bg-muted/40 p-3.5">
                <Bone className="h-3 w-full rounded-full" />
                <Bone className="h-3 w-4/5 rounded-full" />
                <Bone className="h-3 w-2/3 rounded-full" />
              </div>
              <div className="mt-3 space-y-2">
                <Bone className="h-3 w-24 rounded-full bg-teal-500/15" />
                <Bone className="h-12 w-full rounded-xl" />
                <Bone className="h-12 w-full rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </SkeletonRoot>
  );
}
