"use client";

import { useEffect, useRef, useState } from "react";
import { normalizeSearch } from "@/lib/doctor/search";

/**
 * Search box that triggers a SERVER search: waits `debounceMs` after the last keystroke, sends the normalised text,
 * never fires on mount, and follows the URL when it changes from outside (back / forward).
 */
export function useDebouncedSearch(appliedQuery: string, onApply: (normalized: string) => void, debounceMs = 350) {
  const [input, setInput] = useState(appliedQuery);
  const applied = useRef(appliedQuery);
  const onApplyRef = useRef(onApply);
  onApplyRef.current = onApply;

  useEffect(() => { setInput(appliedQuery); applied.current = appliedQuery; }, [appliedQuery]);

  useEffect(() => {
    const normalized = normalizeSearch(input);
    if (normalized === applied.current) return;
    const id = setTimeout(() => { applied.current = normalized; onApplyRef.current(normalized); }, debounceMs);
    return () => clearTimeout(id);
  }, [input, debounceMs]);

  return { input, setInput };
}
