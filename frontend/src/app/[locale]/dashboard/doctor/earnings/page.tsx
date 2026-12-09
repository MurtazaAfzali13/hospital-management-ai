import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  DoctorEarningsClient,
  type DoctorEarningRow,
} from "@/components/doctors/earnings/DoctorEarningsClient";

export default async function DoctorEarningsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "doctor") {
    redirect(`/${locale}/dashboard/patient`);
  }

  const [{ data: doctor }, { data: payments }, { data: appointments }] =
    await Promise.all([
      supabase
        .from("doctors")
        .select("consultation_fee")
        .eq("id", user.id)
        .single(),
      supabase
        .from("payments")
        .select(
          `
          id,
          appointment_id,
          amount,
          status,
          paid_at,
          created_at,
          patient:profiles!payments_patient_id_fkey (
            full_name,
            full_name_en,
            phone
          ),
          appointment:appointments!payments_appointment_id_fkey (
            appointment_time,
            status
          )
        `
        )
        .eq("doctor_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("appointments")
        .select(
          `
          id,
          appointment_time,
          status,
          patient:profiles!appointments_patient_id_fkey (
            full_name,
            full_name_en,
            phone
          ),
          payment:payments (
            id,
            amount,
            status,
            paid_at
          )
        `
        )
        .eq("doctor_id", user.id)
        .order("appointment_time", { ascending: false }),
    ]);

  const defaultFee = Number(doctor?.consultation_fee ?? 0);
  const paymentByAppt = new Map(
    (payments ?? []).map((p: any) => [p.appointment_id, p])
  );

  const rows: DoctorEarningRow[] = [];

  // پرداخت‌های ثبت‌شده
  for (const pay of payments ?? []) {
    const patientRaw = Array.isArray(pay.patient) ? pay.patient[0] : pay.patient;
    const apptRaw = Array.isArray(pay.appointment)
      ? pay.appointment[0]
      : pay.appointment;

    rows.push({
      key: `pay-${pay.id}`,
      paymentId: pay.id,
      appointmentId: pay.appointment_id,
      amount: Number(pay.amount ?? 0),
      status: pay.status as "paid" | "unpaid" | "refunded",
      paidAt: pay.paid_at,
      appointmentTime: apptRaw?.appointment_time ?? pay.created_at,
      patientName: patientRaw?.full_name ?? "—",
      patientNameEn: patientRaw?.full_name_en ?? null,
      patientPhone: patientRaw?.phone ?? null,
    });
  }

  // نوبت‌های بدون ردیف پرداخت → unpaid
  for (const appt of appointments ?? []) {
    if (paymentByAppt.has(appt.id)) continue;
    const paymentRaw = Array.isArray(appt.payment)
      ? appt.payment[0]
      : appt.payment;
    if (paymentRaw) continue;

    const patientRaw = Array.isArray(appt.patient)
      ? appt.patient[0]
      : appt.patient;

    rows.push({
      key: `appt-${appt.id}`,
      paymentId: null,
      appointmentId: appt.id,
      amount: defaultFee,
      status: "unpaid",
      paidAt: null,
      appointmentTime: appt.appointment_time,
      patientName: patientRaw?.full_name ?? "—",
      patientNameEn: patientRaw?.full_name_en ?? null,
      patientPhone: patientRaw?.phone ?? null,
    });
  }

  rows.sort(
    (a, b) =>
      new Date(b.appointmentTime).getTime() -
      new Date(a.appointmentTime).getTime()
  );

  return (
    <DoctorEarningsClient initialRows={rows} defaultFee={defaultFee} />
  );
}
