"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ListPaginationProps {
  page: number;
  pageCount: number;
  disabled?: boolean;
  onPage: (page: number) => void;
  labels: { aria: string; previous: string; next: string; pageOf: string };
}

/**
 * previous / next with a "page X of Y" label; renders nothing for a single page.
 * RTL: the arrows are mirrored by CSS (`rtl:rotate-180`) which follows the REAL `dir` of the page. The old version chose the
 * icon from the locale string, so whenever the locale and the document direction disagreed the arrows pointed the wrong way.
 * The DOM order is "previous, label, next" in both directions; flexbox puts "previous" on the right in RTL by itself.
 */
export function ListPagination({ page, pageCount, disabled = false, onPage, labels }: ListPaginationProps) {
  if (pageCount <= 1) return null;
  const btn =
    "inline-flex h-9 items-center gap-1.5 rounded-xl border border-border/70 bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50";
  return (
    <nav className="flex items-center justify-center gap-3" aria-label={labels.aria}>
      <button type="button" className={btn} disabled={disabled || page <= 1} onClick={() => onPage(page - 1)}>
        <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
        {labels.previous}
      </button>
      <span className="text-xs font-medium text-muted-foreground" aria-live="polite">{labels.pageOf}</span>
      <button type="button" className={btn} disabled={disabled || page >= pageCount} onClick={() => onPage(page + 1)}>
        {labels.next}
        <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
      </button>
    </nav>
  );
}
