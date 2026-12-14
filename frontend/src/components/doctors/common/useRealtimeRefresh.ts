"use client";

import { useEffect, useRef, useState } from "react";
import type { RealtimePostgresChangesPayload, SupabaseClient } from "@supabase/supabase-js";
import { createRefreshScheduler } from "@/lib/doctor/refresh-scheduler"

export interface RealtimeSubscription { table: string; filter: string }

/**
 * Keeps a SERVER-RENDERED list fresh. The list is not merged row by row on the client any more (that is where
 * stale overwrites / duplicates came from): every relevant change schedules ONE debounced `refresh()` of the page,
 * and the server stays the single source of truth.
 *  - channel is filtered per doctor and removed on unmount
 *  - after a reconnect, when the tab becomes visible again and when the network comes back: one catch-up refresh
 *  - `onEvent` lets the page react to a specific event (e.g. a toast on INSERT)
 */
export function useRealtimeRefresh(opts: {
  supabase: SupabaseClient;
  channelName: string;
  subscriptions: RealtimeSubscription[];
  refresh: () => void;
  onEvent?: (payload: RealtimePostgresChangesPayload<Record<string, unknown>>) => void;
  debounceMs?: number;
  enabled?: boolean;
}): { isLive: boolean } {
  const { supabase, channelName, debounceMs = 400, enabled = true } = opts;
  const [isLive, setIsLive] = useState(false);
  const refreshRef = useRef(opts.refresh);
  const onEventRef = useRef(opts.onEvent);
  refreshRef.current = opts.refresh;
  onEventRef.current = opts.onEvent;
  const subsKey = JSON.stringify(opts.subscriptions);

  useEffect(() => {
    if (!enabled) return;
    const subs = JSON.parse(subsKey) as RealtimeSubscription[];
    const scheduler = createRefreshScheduler(() => refreshRef.current(), debounceMs);
    let hasSubscribed = false;

    let channel = supabase.channel(channelName);
    for (const s of subs) {
      channel = channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table: s.table, filter: s.filter },
        (payload) => { onEventRef.current?.(payload as RealtimePostgresChangesPayload<Record<string, unknown>>); scheduler.schedule(); }
      );
    }
    channel.subscribe((status) => {
      setIsLive(status === "SUBSCRIBED");
      if (status === "SUBSCRIBED") {
        if (hasSubscribed) scheduler.schedule();          // a RE-connection: catch up on what was missed
        hasSubscribed = true;
      }
    });

    const onVisible = () => { if (document.visibilityState === "visible") scheduler.schedule(); };
    const onOnline = () => scheduler.schedule();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onOnline);

    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onOnline);
      scheduler.cancel();
      setIsLive(false);
      void supabase.removeChannel(channel);
    };
  }, [supabase, channelName, subsKey, debounceMs, enabled]);

  return { isLive };
}
