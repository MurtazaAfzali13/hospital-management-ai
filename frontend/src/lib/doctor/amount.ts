import { MAX_PAYMENT_AMOUNT } from "@/lib/doctor/validation";
import { normalizeDigits } from "@/lib/doctor/search";

/**
 * Money typed by a human -> number, or null when it is not a clean amount.
 *   ""  / "abc" / "-5" / "1e3" / "10." / "1,5" -> null          ("" used to become 0 via Number(""))
 *   "۱۵۰۰" (Persian digits)                    -> 1500
 *   "0" is allowed (an explicit free visit), up to two decimals, up to MAX_PAYMENT_AMOUNT
 */
export function parseAmountInput(raw: string, max: number = MAX_PAYMENT_AMOUNT): number | null {
  const s = normalizeDigits(raw).trim();
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) && n <= max ? n : null;
}
