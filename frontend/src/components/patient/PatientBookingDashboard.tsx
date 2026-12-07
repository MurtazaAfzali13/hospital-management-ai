"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";

import {
  Stethoscope,
  Calendar as CalendarIcon,
  Clock,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Sparkles,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { bookAppointment } from "@/actions/appointments";
import { cn } from "@/lib/utils";

export interface ActiveDoctor {
  id: string;
  full_name: string;
  full_name_en: string | null;
  specialty: string;
  specialty_en: string | null;
  consultation_fee: number;
  bio: string | null;
  bio_en: string | null;
}

export interface UpcomingAppointmentSummary {
  id: string;
  appointment_time: string;
  status: string;
  doctor_name: string;
  doctor_specialty: string;
}

interface PatientBookingDashboardProps {
  doctors: ActiveDoctor[];
  bookedSlots: { doctor_id: string; appointment_time: string }[];
  isProfileComplete: boolean;
  upcomingAppointment: UpcomingAppointmentSummary | null;
  stats: {
    visits: number;
    upcoming: number;
    doctorsSeen: number;
  };
}

const DEFAULT_TIME_SLOTS = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "14:00",
  "15:00",
  "16:00",
];

export function PatientBookingDashboard({
  doctors,
  bookedSlots,
  isProfileComplete,
  upcomingAppointment,
  stats,
}: PatientBookingDashboardProps) {
  const t = useTranslations("patientBooking");
  const locale = useLocale();
  const isRtl = locale === "fa";
  const router=useRouter()

  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(
    doctors[0]?.id ?? ""
  );

  // تولید ۷ روز آینده
  const next7Days = useMemo(() => {
    const days: Date[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      days.push(d);
    }
    return days;
  }, []);

  const [selectedDateIndex, setSelectedDateIndex] = useState<number>(0);
  const [selectedSlot, setSelectedSlot] = useState<string>("");
  const [reason, setReason] = useState<string>("");
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const selectedDoctor = doctors.find((d) => d.id === selectedDoctorId);
  const selectedDate = next7Days[selectedDateIndex];

  // بررسی اینکه کدام ساعت‌ها برای داکتر و تاریخ انتخاب‌شده قبلاً رزرو یا منقضی شده‌اند
  const getSlotStatus = (timeStr: string) => {
    const [hours, minutes] = timeStr.split(":").map(Number);
    const slotDate = new Date(selectedDate);
    slotDate.setHours(hours, minutes, 0, 0);

    const isPast = slotDate.getTime() <= Date.now();
    const isTaken = bookedSlots.some((b) => {
      if (b.doctor_id !== selectedDoctorId) return false;
      const bookedDate = new Date(b.appointment_time);
      return (
        bookedDate.getFullYear() === slotDate.getFullYear() &&
        bookedDate.getMonth() === slotDate.getMonth() &&
        bookedDate.getDate() === slotDate.getDate() &&
        bookedDate.getHours() === slotDate.getHours() &&
        bookedDate.getMinutes() === slotDate.getMinutes()
      );
    });

    return { isPast, isTaken, iso: slotDate.toISOString() };
  };

  const handleBook = () => {
    if (!selectedDoctorId || !selectedSlot) return;
    setFeedback(null);

    const { iso } = getSlotStatus(selectedSlot);

    startTransition(async () => {
      const result = await bookAppointment(locale, {
        doctor_id: selectedDoctorId,
        appointment_time: iso,
        reason,
      });

      if (result.success) {
        setFeedback({ type: "success", message: t("success") });
        setSelectedSlot("");
        setReason("");
        router.push(`/${locale}/dashboard/patient/appointments`);
        router.refresh();
      } else {
        setFeedback({
          type: "error",
          message: t(`errors.${result.errorKey || "generic"}`),
        });
      }
    });
  };

  const getDoctorName = (doc: ActiveDoctor) =>
    locale === "en" && doc.full_name_en ? doc.full_name_en : doc.full_name;

  const getDoctorSpecialty = (doc: ActiveDoctor) =>
    locale === "en" && doc.specialty_en ? doc.specialty_en : doc.specialty;

  const formatDayShort = (date: Date) =>
    new Intl.DateTimeFormat(locale === "fa" ? "fa-AF" : "en-US", {
      weekday: "short",
    }).format(date);

  const formatDayNum = (date: Date) =>
    new Intl.DateTimeFormat(locale === "fa" ? "fa-AF" : "en-US", {
      day: "numeric",
    }).format(date);

  const formatFullDate = (date: Date) =>
    new Intl.DateTimeFormat(locale === "fa" ? "fa-AF" : "en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    }).format(date);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Main Column: Booking Flow */}
      <div className="space-y-4 lg:col-span-8">
        {/* Profile Incomplete Gate */}
        {!isProfileComplete && (
          <div className="flex flex-col justify-between gap-3 rounded-3xl border border-amber-200 bg-amber-50/90 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <h3 className="text-sm font-bold text-amber-900">
                  {t("profileRequiredTitle")}
                </h3>
                <p className="mt-0.5 text-xs text-amber-800">
                  {t("profileRequiredDesc")}
                </p>
              </div>
            </div>
            <Link
              href={`/${locale}/dashboard/patient/profile`}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-amber-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-amber-700"
            >
              <span>{t("goToProfile")}</span>
              {isRtl ? (
                <ArrowLeft className="h-3.5 w-3.5" />
              ) : (
                <ArrowRight className="h-3.5 w-3.5" />
              )}
            </Link>
          </div>
        )}

        {/* Feedback Alert */}
        {feedback && (
          <div
            className={cn(
              "flex items-center gap-2.5 rounded-2xl border px-4 py-3.5 text-sm font-medium",
              feedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            )}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {doctors.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-teal-100/60 bg-white p-12 text-center shadow-sm">
            <Sparkles className="mb-3 h-7 w-7 text-teal-500" />
            <p className="text-sm text-slate-500">{t("noDoctors")}</p>
          </div>
        ) : (
          <>
            {/* 1. Doctor Selector Card */}
            <div className="rounded-3xl border border-teal-100/60 bg-white p-5 shadow-sm">
              <label className="mb-3 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                {t("selectDoctor")}
              </label>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {doctors.map((doc) => {
                  const isSelected = doc.id === selectedDoctorId;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => {
                        setSelectedDoctorId(doc.id);
                        setSelectedSlot("");
                      }}
                      className={cn(
                        "flex items-center justify-between rounded-2xl border p-3.5 text-start transition-all",
                        isSelected
                          ? "border-teal-600 bg-teal-600 text-white shadow-md shadow-teal-600/20"
                          : "border-slate-100 bg-slate-50/70 text-slate-800 hover:border-teal-200 hover:bg-teal-50/40"
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={cn(
                            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                            isSelected
                              ? "bg-white/20 text-white"
                              : "bg-teal-100/80 text-teal-700"
                          )}
                        >
                          <Stethoscope className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold">
                            {getDoctorName(doc)}
                          </p>
                          <p
                            className={cn(
                              "truncate text-xs",
                              isSelected ? "text-teal-100" : "text-slate-500"
                            )}
                          >
                            {getDoctorSpecialty(doc)}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 ps-2 text-end">
                        <span
                          className={cn(
                            "text-xs font-bold",
                            isSelected ? "text-white" : "text-teal-700"
                          )}
                        >
                          {doc.consultation_fee.toLocaleString()} {t("currency")}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. 7-Day Horizontal Date Strip */}
            <div className="rounded-3xl border border-teal-100/60 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">
                  {t("chooseDate")}
                </span>
                <span className="text-xs font-medium text-slate-400">
                  {formatFullDate(selectedDate)}
                </span>
              </div>

              <div className="grid grid-cols-7 gap-2">
                {next7Days.map((day, idx) => {
                  const isActive = idx === selectedDateIndex;
                  return (
                    <button
                      key={day.toISOString()}
                      type="button"
                      onClick={() => {
                        setSelectedDateIndex(idx);
                        setSelectedSlot("");
                      }}
                      className={cn(
                        "flex flex-col items-center justify-center rounded-2xl py-3 transition-all",
                        isActive
                          ? "bg-teal-600 text-white shadow-md shadow-teal-600/20"
                          : "bg-slate-50 text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                      )}
                    >
                      <span
                        className={cn(
                          "text-[11px] font-medium",
                          isActive ? "text-teal-100" : "text-slate-400"
                        )}
                      >
                        {formatDayShort(day)}
                      </span>
                      <span
                        className={cn(
                          "mt-1.5 flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold",
                          isActive ? "bg-white text-teal-700" : ""
                        )}
                      >
                        {formatDayNum(day)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Time Slots & Reason */}
            <div className="rounded-3xl border border-teal-100/60 bg-white p-5 shadow-sm space-y-5">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">
                    {t("chooseTime")}
                  </span>
                  {selectedDoctor && (
                    <span className="text-xs font-medium text-teal-700">
                      {t("consultationFee")}:{" "}
                      {selectedDoctor.consultation_fee.toLocaleString()}{" "}
                      {t("currency")}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {DEFAULT_TIME_SLOTS.map((slot) => {
                    const { isPast, isTaken } = getSlotStatus(slot);
                    const disabled = isPast || isTaken;
                    const isSelected = selectedSlot === slot;

                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={disabled}
                        onClick={() => setSelectedSlot(slot)}
                        className={cn(
                          "flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold transition-all",
                          disabled
                            ? "cursor-not-allowed bg-slate-100 text-slate-400 line-through"
                            : isSelected
                              ? "bg-teal-600 text-white shadow-md shadow-teal-600/20"
                              : "bg-teal-50/80 text-teal-800 hover:bg-teal-100"
                        )}
                      >
                        <Clock className="h-3.5 w-3.5" />
                        <span dir="ltr">{slot}</span>
                        {isTaken && (
                          <span className="text-[10px] no-underline">
                            ({t("slotBooked")})
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Reason Input */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  {t("reasonLabel")}
                </label>
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={t("reasonPlaceholder")}
                  className="w-full rounded-2xl border border-transparent bg-slate-100/80 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white"
                />
              </div>

              {/* Book CTA Button */}
              <button
                type="button"
                disabled={!isProfileComplete || !selectedSlot || isPending}
                onClick={handleBook}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-teal-600 py-3.5 text-sm font-bold text-white shadow-md shadow-teal-600/20 transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{isPending ? t("booking") : t("bookButton")}</span>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Side Column: Upcoming, Stats, How Booking Works */}
      <div className="space-y-4 lg:col-span-4">
        {/* Upcoming Appointment Card */}
        <div className="rounded-3xl border border-teal-100/60 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              {t("upcomingTitle")}
            </h3>
            <Link
              href={`/${locale}/dashboard/patient/appointments`}
              className="text-xs font-semibold text-teal-600 hover:text-teal-700"
            >
              {t("seeAll")}
            </Link>
          </div>

          {upcomingAppointment ? (
            <div className="rounded-2xl bg-teal-50/70 p-4 border border-teal-100">
              <p className="text-sm font-bold text-slate-900">
                {upcomingAppointment.doctor_name}
              </p>
              <p className="text-xs text-teal-700">
                {upcomingAppointment.doctor_specialty}
              </p>
              <div className="mt-3 flex items-center gap-2 text-xs text-slate-600">
                <CalendarIcon className="h-3.5 w-3.5 text-teal-600" />
                <span>
                  {new Intl.DateTimeFormat(
                    locale === "fa" ? "fa-AF" : "en-US",
                    {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }
                  ).format(new Date(upcomingAppointment.appointment_time))}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl bg-slate-50/80 py-7 text-center">
              <Sparkles className="mb-2 h-5 w-5 text-teal-500" />
              <p className="text-xs text-slate-500">{t("noUpcoming")}</p>
            </div>
          )}
        </div>

        {/* 3-Metric Stats Card */}
        <div className="grid grid-cols-3 divide-x divide-slate-100 rtl:divide-x-reverse rounded-3xl border border-teal-100/60 bg-white p-4 text-center shadow-sm">
          <div>
            <p className="text-xl font-bold text-slate-900">{stats.visits}</p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {t("stats.visits")}
            </p>
          </div>
          <div>
            <p className="text-xl font-bold text-teal-600">{stats.upcoming}</p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {t("stats.upcoming")}
            </p>
          </div>
          <div>
            <p className="text-xl font-bold text-slate-900">
              {stats.doctorsSeen}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {t("stats.doctorsSeen")}
            </p>
          </div>
        </div>

        {/* How Booking Works Card */}
        <div className="rounded-3xl border border-teal-100/60 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-teal-600" />
            <h3 className="text-sm font-bold text-slate-900">
              {t("howItWorks.title")}
            </h3>
          </div>

          <ol className="space-y-4">
            {[1, 2, 3, 4].map((step) => (
              <li key={step} className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-50 text-xs font-bold text-teal-700 border border-teal-100">
                  {step}
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    {t(`howItWorks.step${step}Title`)}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                    {t(`howItWorks.step${step}Desc`)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}