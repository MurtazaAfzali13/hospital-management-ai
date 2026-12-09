import React from "react";
import { Bone, SkeletonRoot } from "./DoctorSkeletonPrimitives";

export function DoctorPatientsSkeleton() {
  return (
    <SkeletonRoot>
      <div
        className="dds-in flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        style={{ animationDelay: "40ms" }}
      >
        <div className="space-y-2">
          <Bone className="h-7 w-52 max-w-full rounded-xl sm:h-8 sm:w-64" />
          <Bone className="h-3.5 w-60 max-w-full rounded-full sm:w-80" />
        </div>
        <Bone className="h-10 w-full rounded-xl sm:w-80" />
      </div>

      <div className="dds-in" style={{ animationDelay: "90ms" }}>
        <Bone className="h-9 w-36 rounded-xl" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="dds-in flex flex-col rounded-2xl border border-border/70 bg-card p-5 shadow-xs dark:bg-card/80"
            style={{ animationDelay: `${140 + i * 60}ms` }}
          >
            <div className="flex items-start gap-3">
              <Bone className="h-12 w-12 shrink-0 rounded-full bg-teal-500/15" />
              <div className="min-w-0 flex-1 space-y-2">
                <Bone className="h-4 w-32 rounded-lg" />
                <Bone className="h-3 w-24 rounded-full" />
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <Bone className="h-3 w-28 rounded-full" />
              <Bone className="h-3 w-36 rounded-full" />
              <Bone className="h-3.5 w-24 rounded-full bg-teal-500/15" />
            </div>

            <Bone className="mt-5 h-9 w-full rounded-xl bg-teal-500/20" />
          </div>
        ))}
      </div>
    </SkeletonRoot>
  );
}
