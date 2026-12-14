"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLocale } from "next-intl";

interface ListPaginationProps {
  page: number;
  pageCount: number;
  disabled?: boolean;
  onPage: (page: number) => void;
  labels: { aria: string; previous: string; next: string; pageOf: string };
}

/** previous / next with a "page X of Y" label; arrows mirror in RTL; renders nothing for a single page */
export function ListPagination({ page, pageCount, disabled = false, onPage, labels }: ListPaginationProps) {
  const isRtl = useLocale() === "fa";
  if (pageCount <= 1) return null;
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;
  const btn =
    "inline-flex h-9 items-center gap-1.5 rounded-xl border border-border/70 bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50";
  return (
    <nav className="flex items-center justify-center gap-3" aria-label={labels.aria}>
      <button type="button" className={btn} disabled={disabled || page <= 1} onClick={() => onPage(page - 1)}>
        <PrevIcon className="h-4 w-4" />
        {labels.previous}
      </button>
      <span className="text-xs font-medium text-muted-foreground">{labels.pageOf}</span>
      <button type="button" className={btn} disabled={disabled || page >= pageCount} onClick={() => onPage(page + 1)}>
        {labels.next}
        <NextIcon className="h-4 w-4" />
      </button>
    </nav>
  );
}
