"use client";

import { useEffect, useState } from "react";

/**
 * "Now" that is IDENTICAL on the server render and on the first client render (it starts from the
 * server's timestamp), then ticks with the real clock after mount. Combined with the explicit
 * `timeZone` in formatClinicDate() this removes the SSR/hydration text mismatch (M2) without a flash.
 */
export function useClinicNow(serverNowISO: string, tickMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date(serverNowISO));
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), tickMs);
    return () => window.clearInterval(id);
  }, [tickMs]);
  return now;
}
