import type { AnalyticsRange } from "@/components/doctors/overview/types";
import type { OverviewData } from "@/lib/doctor/overview-data";

/**
 * Framework-free controller for the overview page's data loading (this is where bug H5 lived).
 * Guarantees:
 *   1. LATEST-WINS: every load gets an increasing id; a response is applied only if it is still the newest.
 *      (an old "week" response can never overwrite the data of the "month" tab the user just selected)
 *   2. A failed part keeps the previous data (null parts are never applied) and raises the error flag.
 *   3. Realtime bursts are debounced into ONE refresh, for the range selected AT THAT MOMENT.
 *   4. After dispose() nothing is applied and no timer is left behind.
 */
export interface OverviewControllerDeps {
  initialRange: AnalyticsRange;
  fetchData: (range: AnalyticsRange) => Promise<OverviewData>;
  onData: (parts: Pick<OverviewData, "analytics" | "today" | "recent">) => void;
  onLoading: (loading: boolean) => void;
  onError: (failed: boolean) => void;
  debounceMs?: number;
}

export interface OverviewController {
  getRange(): AnalyticsRange;
  changeRange(next: AnalyticsRange): Promise<boolean>;
  refreshNow(): Promise<boolean>;
  refreshSoon(): void;
  dispose(): void;
}

export function createOverviewController(deps: OverviewControllerDeps): OverviewController {
  const debounceMs = deps.debounceMs ?? 400;
  let range = deps.initialRange;
  let seq = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let disposed = false;

  async function load(target: AnalyticsRange): Promise<boolean> {
    const id = ++seq;
    let data: OverviewData;
    try {
      data = await deps.fetchData(target);
    } catch (e) {
      console.error("overview load failed:", e);
      if (!disposed && id === seq) { deps.onError(true); deps.onLoading(false); }
      return false;
    }
    if (disposed || id !== seq) return false;            // superseded by a newer request -> discard
    deps.onData({ analytics: data.analytics, today: data.today, recent: data.recent });
    deps.onError(data.failed.length > 0);
    deps.onLoading(false);
    return true;
  }

  return {
    getRange: () => range,
    async changeRange(next) {
      if (disposed || next === range) return false;
      range = next;
      clearTimeout(timer);
      deps.onLoading(true);
      return load(next);
    },
    refreshNow: () => (disposed ? Promise.resolve(false) : load(range)),
    refreshSoon() {
      if (disposed) return;
      clearTimeout(timer);
      timer = setTimeout(() => { void load(range); }, debounceMs);   // reads the range when it FIRES
    },
    dispose() { disposed = true; clearTimeout(timer); },
  };
}
