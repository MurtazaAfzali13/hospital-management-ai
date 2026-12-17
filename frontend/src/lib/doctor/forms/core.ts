// منطق خالص و مشترک فرم‌ها (بدون وابستگی به React) — قابل تست

/** باید دقیقاً با schema سرور یکی باشد. اعداد طول فعلاً فرضی‌اند. */
export const LIMITS = {
  medications: 30,
  symptoms: 2000,
  diagnosis: 500,
  notes: 2000,
  medName: 200,
  medShort: 100,
  instructions: 500,
  specialty: 100,
  bio: 2000,
} as const;

export type ActionOutcome<T> = { ok: true; value: T } | { ok: false };

/**
 * server action را اجرا می‌کند و خطای شبکه/timeout را به مقدار تبدیل می‌کند
 * تا به Error Boundary نرسد. خطاهای داخلی Next (redirect/notFound) دوباره پرتاب می‌شوند.
 * توجه: ok:false یعنی «نتیجه نامعلوم»؛ ممکن است سرور ذخیره کرده باشد.
 */
export async function runAction<T>(fn: () => Promise<T>): Promise<ActionOutcome<T>> {
  try {
    return { ok: true, value: await fn() };
  } catch (error) {
    const digest = (error as { digest?: unknown } | null)?.digest;
    if (typeof digest === "string" && digest.startsWith("NEXT_")) throw error;
    console.error(error);
    return { ok: false };
  }
}

/** ارقام فارسی و عربی و جداکننده‌هایشان را به معادل لاتین تبدیل می‌کند */
export function toLatinDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/٫/g, ".")
    .replace(/٬/g, ",");
}

/** مبلغ نامنفی با حداکثر دو رقم اعشار؛ در غیر این صورت null */
export function parseFee(raw: string): number | null {
  const s = toLatinDigits(raw).trim();
  if (!/^(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/.test(s)) return null;
  const n = Number(s.replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

export type MedicationRow = Medication & { key: number };

const REQUIRED = ["name", "dosage", "frequency", "duration"] as const;

export const emptyRow = (key: number): MedicationRow => ({
  key,
  name: "",
  dosage: "",
  frequency: "",
  duration: "",
  instructions: "",
});

export const medErrorKey = (rowKey: number, field: string) =>
  `medications.${rowKey}.${field}`;

/** ردیف‌های خالی را حذف و ردیف‌های نیمه‌پر را پیش از ارسال علامت می‌زند */
export function prepareMedications(rows: MedicationRow[]) {
  const medications: Medication[] = [];
  const rowKeys: number[] = [];
  const errors: Record<string, string> = {};

  for (const row of rows) {
    const med: Medication = {
      name: row.name.trim(),
      dosage: row.dosage.trim(),
      frequency: row.frequency.trim(),
      duration: row.duration.trim(),
      instructions: row.instructions?.trim() || undefined,
    };
    if (!REQUIRED.some((f) => med[f]) && !med.instructions) continue;

    for (const f of REQUIRED) {
      // کلید نام دارو در پیام‌ها medicationNameRequired است
      if (!med[f]) {
        errors[medErrorKey(row.key, f)] =
          f === "name" ? "medicationNameRequired" : `${f}Required`;
      }
    }
    medications.push(med);
    rowKeys.push(row.key);
  }
  return { medications, rowKeys, errors };
}

/** اندیس آرایه‌ی ارسالی را به کلید پایدار ردیف در فرم برمی‌گرداند */
export function mapServerErrors(
  fieldErrors: Record<string, string>,
  rowKeys: number[]
): Record<string, string> {
  const mapped: Record<string, string> = {};
  for (const [path, message] of Object.entries(fieldErrors)) {
    const match = path.match(/^medications\.(\d+)\.(.+)$/);
    const rowKey = match ? rowKeys[Number(match[1])] : undefined;
    mapped[match && rowKey !== undefined ? medErrorKey(rowKey, match[2]) : path] =
      message;
  }
  return mapped;
}

/** رکوردهای تازه‌ای که هنوز در داده‌ی سرور نیستند، بالای تاریخچه می‌مانند */
export function mergeHistory<T extends { id: string }>(server: T[], local: T[]): T[] {
  const known = new Set(server.map((item) => item.id));
  return [...local.filter((item) => !known.has(item.id)), ...server];
}
