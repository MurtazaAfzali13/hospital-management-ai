export interface AppointmentRow {
  id: string; patient_id: string; appointment_time: string; status: string; reason: string | null;
  patient: { id: string; full_name: string; full_name_en: string | null; phone: string | null; age: number | null; gender: string | null; avatar_url: string | null } | null;
  payment: { id: string; amount: number; status: string; paid_at: string | null } | null;
}
const one = (v: unknown) => (Array.isArray(v) ? v[0] ?? null : v ?? null);

/** typed boundary instead of `(row: any)`: PostgREST may return an embedded row as an object or a 1-element array */
export function normalizeAppointmentRows(rows: unknown): AppointmentRow[] {
  if (!Array.isArray(rows)) return [];
  return (rows as Array<Record<string, unknown>>).filter((r) => r && typeof r.id === "string").map((r) => {
    const pay = one(r.payment) as { id: string; amount: unknown; status: string; paid_at: string | null } | null;
    return {
      id: r.id as string,
      patient_id: String(r.patient_id),
      appointment_time: String(r.appointment_time),
      status: String(r.status),
      reason: (r.reason as string | null) ?? null,
      patient: one(r.patient) as AppointmentRow["patient"],
      payment: pay ? { id: pay.id, amount: Number(pay.amount ?? 0), status: pay.status, paid_at: pay.paid_at } : null,
    };
  });
}
