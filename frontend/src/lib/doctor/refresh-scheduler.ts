/**
 * Debounce for "something changed in the database -> re-fetch the page" signals.
 * A burst of realtime events becomes ONE refresh (trailing edge). cancel() leaves no timer behind.
 */
export interface RefreshScheduler { schedule(): void; flush(): void; cancel(): void }

export function createRefreshScheduler(refresh: () => void, delayMs = 400): RefreshScheduler {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const clear = () => { if (timer !== undefined) { clearTimeout(timer); timer = undefined; } };
  return {
    schedule() { clear(); timer = setTimeout(() => { timer = undefined; refresh(); }, delayMs); },
    flush() { if (timer !== undefined) { clear(); refresh(); } },
    cancel: clear,
  };
}
