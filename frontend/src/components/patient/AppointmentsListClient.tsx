"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import {
  Calendar,
  Clock,
  Stethoscope,
  Radio,
  Sparkles,
  XCircle,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cancelAppointment } from "@/actions/appointments";
import { cn } from "@/lib/utils";

export interface PatientAppointmentItem {
  id: string;
  appointment_time: string;
  status: "pending" | "in_progress" | "completed" | "cancelled" | "no_show";
  reason: string | null;
  doctor_name: string;
  doctor_specialty: string;
  consultation_fee: number;
}

interface AppointmentsListClientProps {
  patientId: string;
  initialAppointments: PatientAppointmentItem[];
}

const STATUS_STYLES: Record<PatientAppointmentItem["status"], string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  in_progress: "bg-teal-50 text-teal-700 border-teal-200 animate-pulse",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
  no_show: "bg-slate-100 text-slate-600 border-slate-200",
};

export function AppointmentsListClient({
  patientId,
  initialAppointments,
}: AppointmentsListClientProps) {
  const t = useTranslations("patientAppointments");
  const locale = useLocale();

  const [appointments, setAppointments] =
    useState<PatientAppointmentItem[]>(initialAppointments);
  const [activeTab, setActiveTab] = useState<"upcoming" | "past">("upcoming");
  const [liveToast, setLiveToast] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  // اتصال به Supabase Realtime برای آپدیت زنده وضعیت نوبت‌ها
  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`patient-appointments-${patientId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "appointments",
          filter: `patient_id=eq.${patientId}`,
        },
        (payload) => {
          const updated = payload.new as {
            id: string;
            status: PatientAppointmentItem["status"];
            appointment_time: string;
            reason: string | null;
          };

          setAppointments((prev) =>
            prev.map((item) =>
              item.id === updated.id
                ? {
                    ...item,
                    status: updated.status,
                    appointment_time: updated.appointment_time,
                    reason: updated.reason,
                  }
                : item
            )
          );

          setLiveToast(true);
          setTimeout(() => setLiveToast(false), 4000);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [patientId]);

  const handleCancel = (id: string) => {
    setCancellingId(id);
    startTransition(async () => {
      const res = await cancelAppointment(locale, id);
      if (res.success) {
        setAppointments((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, status: "cancelled" } : item
          )
        );
      }
      setCancellingId(null);
    });
  };

  const upcomingList = appointments.filter(
    (a) => a.status === "pending" || a.status === "in_progress"
  );
  const pastList = appointments.filter(
    (a) =>
      a.status === "completed" ||
      a.status === "cancelled" ||
      a.status === "no_show"
  );

  const visibleList = activeTab === "upcoming" ? upcomingList : pastList;

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat(locale === "fa" ? "fa-AF" : "en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(iso));

  const formatTime = (iso: string) =>
    new Intl.DateTimeFormat(locale === "fa" ? "fa-AF" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));

  return (
    <div className="space-y-4">
      {/* Header Bar: Tabs + Live Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-teal-100/60 bg-white p-3 shadow-sm">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab("upcoming")}
            className={cn(
              "rounded-full px-5 py-2.5 text-xs font-bold transition-all",
              activeTab === "upcoming"
                ? "bg-teal-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            )}
          >
            {t("tabs.upcoming")} ({upcomingList.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("past")}
            className={cn(
              "rounded-full px-5 py-2.5 text-xs font-bold transition-all",
              activeTab === "past"
                ? "bg-teal-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            )}
          >
            {t("tabs.past")} ({pastList.length})
          </button>
        </div>

        <div className="flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-medium text-emerald-700 border border-emerald-100">
          <Radio className="h-3.5 w-3.5 animate-pulse text-emerald-600" />
          <span>{t("liveConnected")}</span>
        </div>
      </div>

      {/* Live Update Toast */}
      {liveToast && (
        <div className="flex items-center gap-2 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs font-semibold text-teal-800">
          <Sparkles className="h-4 w-4 text-teal-600" />
          <span>{t("liveUpdateNotice")}</span>
        </div>
      )}

      {/* Appointments Cards */}
      {visibleList.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-teal-100/60 bg-white p-12 text-center shadow-sm">
          <Sparkles className="mb-3 h-7 w-7 text-teal-500" />
          <p className="text-sm text-slate-500">
            {activeTab === "upcoming" ? t("emptyUpcoming") : t("emptyPast")}
          </p>
          {activeTab === "upcoming" && (
            <Link
              href={`/${locale}/dashboard/patient`}
              className="mt-4 rounded-full bg-teal-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-teal-700"
            >
              {t("bookNew")}
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {visibleList.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-3xl border border-teal-100/60 bg-white p-5 shadow-sm transition hover:border-teal-200"
            >
              <div>
                {/* Top: Doctor & Status Badge */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                      <Stethoscope className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        {item.doctor_name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {item.doctor_specialty}
                      </p>
                    </div>
                  </div>

                  <span
                    className={cn(
                      "shrink-0 rounded-full border px-3 py-1 text-[11px] font-bold",
                      STATUS_STYLES[item.status]
                    )}
                  >
                    {t(`status.${item.status}`)}
                  </span>
                </div>

                {/* Middle: Date, Time & Fee */}
                <div className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl bg-slate-50/80 px-4 py-3 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-teal-600" />
                    <span>{formatDate(item.appointment_time)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-teal-600" />
                    <span dir="ltr">{formatTime(item.appointment_time)}</span>
                  </div>
                  <div className="ms-auto font-semibold text-teal-700">
                    {item.consultation_fee.toLocaleString()} {t("currency")}
                  </div>
                </div>

                {/* Reason */}
                {item.reason && (
                  <p className="mt-3 text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">
                      {t("reason")}:{" "}
                    </span>
                    {item.reason}
                  </p>
                )}
              </div>

              {/* Bottom: Cancel Button (only for pending) */}
              {item.status === "pending" && (
                <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    disabled={cancellingId === item.id}
                    onClick={() => handleCancel(item.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50/60 px-3.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                  >
                    {cancellingId === item.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {cancellingId === item.id
                        ? t("cancelling")
                        : t("cancelButton")}
                    </span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}