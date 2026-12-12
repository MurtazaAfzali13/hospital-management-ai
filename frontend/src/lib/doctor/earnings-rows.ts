export type EarningStatus = "paid" | "unpaid" | "refunded";
export interface EarningRow {
  key: string; paymentId: string | null; appointmentId: string; amount: number; status: EarningStatus;
  paidAt: string | null; appointmentTime: string; patientName: string; patientNameEn: string | null; patientPhone: string | null;
}
export interface PatientEmbed { full_name: string | null; full_name_en: string | null; phone: string | null }
export interface PaymentEmbed { id: string; amount: number | string | null; status: string; paid_at: string | null }
export interface EarningsAppointment {
  id: string; appointment_time: string; status: string;
  patient: PatientEmbed | PatientEmbed[] | null;
  payment: PaymentEmbed | PaymentEmbed[] | null;
}

const one = <T>(v: T | T[] | null | undefined): T | null => (Array.isArray(v) ? v[0] ?? null : v ?? null);

/**
 * Fixes H7. The earnings table used to invent an "unpaid" row (at the doctor's CURRENT fee) for EVERY appointment
 * without a payment — cancelled, no-show, pending and future ones included — which inflated "Unpaid" and offered
 * "Mark paid" on visits that never happened.
 *   - a stored payment is always shown (it is real money data, whatever the appointment status is)
 *   - an appointment WITHOUT a payment becomes an "unpaid" row only when it is COMPLETED
 */
export function buildEarningRows(appointments: EarningsAppointment[], defaultFee: number): EarningRow[] {
  const rows: EarningRow[] = [];
  for (const appt of appointments) {
    const patient = one(appt.patient);
    const pay = one(appt.payment);
    const base = {
      appointmentId: appt.id,
      appointmentTime: appt.appointment_time,
      patientName: patient?.full_name ?? "—",
      patientNameEn: patient?.full_name_en ?? null,
      patientPhone: patient?.phone ?? null,
    };
    if (pay) {
      rows.push({ ...base, key: `pay-${pay.id}`, paymentId: pay.id, amount: Number(pay.amount ?? 0), status: pay.status as EarningStatus, paidAt: pay.paid_at });
    } else if (appt.status === "completed") {
      rows.push({ ...base, key: `appt-${appt.id}`, paymentId: null, amount: defaultFee, status: "unpaid", paidAt: null });
    }
  }
  return rows.sort((a, b) => new Date(b.appointmentTime).getTime() - new Date(a.appointmentTime).getTime());
}
