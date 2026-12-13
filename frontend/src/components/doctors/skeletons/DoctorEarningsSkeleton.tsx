import React from "react";
import { Bone, SkeletonRoot } from "./DoctorSkeletonPrimitives";

const KPI_TINTs = [
  "bg-emerald-50/90 border-emerald-200/70 dark:bg-emerald-950/30 dark:border-emerald-800/50",
  "bg-amber-50/90 border-amber-200/70 dark:bg-amber-950/30 dark:border-amber-800/50",
  "bg-sky-50/90 border-sky-200/70 dark:bg-sky-950/30 dark:border-sky-800/50",
] as const;

export function DoctorEarningsSkeleton() {
  return (
    <SkeletonRoot>
      <div className="dds-in space-y-2" style={{ animationDelay: "40ms" }}>
        <Bone className="h-7 w-56 max-w-full rounded-xl sm:h-8 sm:w-72" />
        <Bone className="h-3.5 w-72 max-w-full rounded-full sm:w-96" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {KPI_TINTs.map((tint, i) => (
          <div
            key={tint}
            className={`dds-in flex items-center gap-4 rounded-2xl border p-5 shadow-xs ${tint}`}
            style={{ animationDelay: `${90 + i * 60}ms` }}
          >
            <Bone className="h-12 w-12 shrink-0 rounded-xl bg-emerald-500/15" />
            <div className="min-w-0 flex-1 space-y-2">
              <Bone className="h-3 w-24 rounded-full" />
              <Bone className="h-6 w-28 rounded-lg" />
            </div>
          </div>
        ))}
      </div>

      <div
        className="dds-in flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-xs md:flex-row md:items-center md:justify-between"
        style={{ animationDelay: "260ms" }}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {Array.from({ length: 3 }).map((_, i) => (
            <Bone
              key={i}
              className={`h-8 rounded-xl ${i === 0 ? "w-14 bg-teal-500/25" : "w-16"}`}
            />
          ))}
        </div>
        <Bone className="h-10 w-full rounded-xl md:w-72" />
      </div>

      <div
        className="dds-in overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs"
        style={{ animationDelay: "320ms" }}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-start">
            <thead>
              <tr className="border-b border-border/60 bg-muted/30">
                {Array.from({ length: 5 }).map((_, i) => (
                  <th key={i} className="px-4 py-3">
                    <Bone className="h-3 w-16 rounded-full" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}>
                  <td className="px-4 py-3">
                    <Bone className="h-4 w-28 rounded-lg" />
                    <Bone className="mt-1.5 h-2.5 w-24 rounded-full" />
                  </td>
                  <td className="px-4 py-3">
                    <Bone className="h-3 w-28 rounded-full" />
                  </td>
                  <td className="px-4 py-3">
                    <Bone className="h-4 w-20 rounded-lg" />
                  </td>
                  <td className="px-4 py-3">
                    <Bone
                      className={`h-5 w-16 rounded-full ${
                        i % 2 === 0 ? "bg-emerald-500/20" : "bg-amber-500/20"
                      }`}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <Bone className="h-8 w-28 rounded-xl bg-teal-500/20" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </SkeletonRoot>
  );
}
