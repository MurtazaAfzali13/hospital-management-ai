"use client";

import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";

interface MobileDrawerProps {
  id: string;
  open: boolean;
  onClose: () => void;
  closeLabel: string;
  /** accessible name of the dialog (the menu title) */
  label: string;
  children: React.ReactNode;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * The phone navigation drawer as a real modal dialog (it used to be a plain div):
 * role=dialog + aria-modal, focus moves in and is RESTORED to the menu button, Tab is trapped, Escape and a tap on the
 * backdrop close it, the page behind does not scroll, and it closes by itself when the window grows to desktop size.
 */
export function MobileDrawer({ id, open, onClose, closeLabel, label, children }: MobileDrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    (panelRef.current?.querySelector<HTMLElement>(FOCUSABLE) ?? panelRef.current)?.focus();

    const mq = typeof window.matchMedia === "function" ? window.matchMedia("(min-width: 1024px)") : null;
    const onChange = () => { if (mq?.matches) onCloseRef.current(); };
    mq?.addEventListener("change", onChange);

    return () => {
      document.body.style.overflow = previousOverflow;
      mq?.removeEventListener("change", onChange);
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.stopPropagation(); onClose(); return; }
    if (e.key !== "Tab") return;
    const nodes = Array.from(panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
    if (nodes.length === 0) { e.preventDefault(); return; }
    const first = nodes[0], last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  return (
    <div className="fixed inset-0 z-50 flex lg:hidden" onKeyDown={onKeyDown}>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onMouseDown={onClose} aria-hidden />
      <div
        ref={panelRef}
        id={id}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className="relative z-10 flex h-full w-64 flex-col shadow-2xl outline-none"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 end-3 z-20 rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20"
          aria-label={closeLabel}
        >
          <X className="h-4 w-4" />
        </button>
        {children}
      </div>
    </div>
  );
}
