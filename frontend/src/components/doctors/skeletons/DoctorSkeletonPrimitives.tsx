import React from "react";
import { cn } from "@/lib/utils";

type BoneProps = React.HTMLAttributes<HTMLDivElement>;

/** Emerald/teal shimmer bone for light & dark surfaces */
export function Bone({ className, ...props }: BoneProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "dds-shimmer relative overflow-hidden bg-emerald-500/10 dark:bg-emerald-400/10",
        className
      )}
      {...props}
    />
  );
}

/** Soft white sheen for colored / gradient highlight cards */
export function BoneLight({ className, ...props }: BoneProps) {
  return (
    <div
      aria-hidden
      className={cn(
        "dds-shimmer dds-shimmer-light relative overflow-hidden bg-white/25",
        className
      )}
      {...props}
    />
  );
}

/** Ambient emerald/teal glow orbs behind dashboard skeletons */
export function SkeletonBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div className="dds-drift absolute -top-24 start-[8%] size-[320px] rounded-full bg-emerald-400/15 blur-[110px] dark:bg-emerald-400/10" />
      <div className="absolute -bottom-28 end-[6%] size-[360px] rounded-full bg-teal-400/12 blur-[120px] dark:bg-teal-400/8" />
    </div>
  );
}

interface SkeletonRootProps {
  children: React.ReactNode;
  className?: string;
}

export function SkeletonRoot({ children, className }: SkeletonRootProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      className={cn("relative space-y-6", className)}
    >
      <SkeletonBackdrop />
      {children}
    </div>
  );
}
