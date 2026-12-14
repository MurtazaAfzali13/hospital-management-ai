"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PaymentDialogProps {
  title: string;
  description: string;
  amountLabel: string;
  cancelLabel: string;
  confirmLabel: string;
  initialAmount: string;
  error: string | null;
  busy: boolean;
  onConfirm: (rawAmount: string) => void;
  onCancel: () => void;
  onAmountChange?: () => void;
}

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), [href], select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Accessible modal: role=dialog + aria-modal + labelled, focus moves into it and is RESTORED on close, Tab is trapped,
 * Escape and a click on the backdrop close it (not while saving), Enter submits, label is bound to the input.
 */
export function PaymentDialog(props: PaymentDialogProps) {
  const { title, description, amountLabel, cancelLabel, confirmLabel, initialAmount, error, busy, onConfirm, onCancel, onAmountChange } = props;
  const [amount, setAmount] = useState(initialAmount);
  const uid = useId();
  const titleId = `${uid}-title`, descId = `${uid}-desc`, inputId = `${uid}-amount`, errId = `${uid}-err`;
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    opener.current = document.activeElement;
    inputRef.current?.focus();
    inputRef.current?.select();
    return () => { (opener.current as HTMLElement | null)?.focus?.(); };
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && !busy) { e.stopPropagation(); onCancel(); return; }
    if (e.key !== "Tab") return;
    const nodes = Array.from(panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
    if (nodes.length === 0) return;
    const first = nodes[0], last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onCancel(); }}
      onKeyDown={onKeyDown}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl"
      >
        <h3 id={titleId} className="text-lg font-bold text-foreground">{title}</h3>
        <p id={descId} className="mt-1 text-xs text-muted-foreground">{description}</p>

        <form
          className="mt-4 space-y-2"
          onSubmit={(e) => { e.preventDefault(); if (!busy) onConfirm(amount); }}
        >
          <label htmlFor={inputId} className="text-xs font-medium text-foreground">{amountLabel}</label>
          <input
            id={inputId}
            ref={inputRef}
            type="text"
            inputMode="decimal"
            dir="ltr"
            autoComplete="off"
            value={amount}
            onChange={(e) => { setAmount(e.target.value); onAmountChange?.(); }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errId : undefined}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
          />
          {error && (
            <p id={errId} role="alert" className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {error}
            </p>
          )}

          <div className="mt-6 flex items-center justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onCancel} disabled={busy} className="rounded-xl">
              {cancelLabel}
            </Button>
            <Button type="submit" size="sm" disabled={busy} className="gap-1.5 rounded-xl bg-teal-600 text-white hover:bg-teal-700">
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {confirmLabel}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
