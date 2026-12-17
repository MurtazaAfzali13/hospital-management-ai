"use client";

import React, { useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "@/i18n/routing";
import { createMedicalRecordAndPrescription } from "@/actions/doctor-records";
import {
  ArrowLeft,
  Phone,
  User,
  MapPin,
  Plus,
  Trash2,
  Pill,
  FileText,
  Loader2,
  CheckCircle2,
  Stethoscope,
  AlertCircle,
  Lock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  LIMITS,
  emptyRow,
  mapServerErrors,
  medErrorKey,
  mergeHistory,
  prepareMedications,
  runAction,
  type Medication,
  type MedicationRow,
} from "@/lib/doctor/forms/core";
import { useUnsavedGuard } from "@/lib/doctor/forms/use-unsaved-guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** منطقه‌ی زمانی کلینیک؛ سرور و مرورگر باید یک تاریخ چاپ کنند */
const CLINIC_TIME_ZONE = "Asia/Kabul";

export interface PatientRecordProfile {
  id: string;
  full_name: string;
  full_name_en: string | null;
  phone: string | null;
  age: number | null;
  gender: string | null;
  avatar_url: string | null;
  address: string | null;
}

export type PatientMedication = Medication;

export interface PatientMedicalHistoryItem {
  id: string;
  appointment_id: string | null;
  symptoms: string | null;
  diagnosis: string;
  notes: string | null;
  created_at: string;
  medications: PatientMedication[];
}

/** created_at خالی یعنی تازه ذخیره شده و زمان سرور هنوز نرسیده */
type HistoryEntry = Omit<PatientMedicalHistoryItem, "created_at"> & {
  created_at: string | null;
};

interface DoctorPatientRecordClientProps {
  patient: PatientRecordProfile;
  history: PatientMedicalHistoryItem[];
  appointmentId: string | null;
}

const MED_FIELDS = [
  { field: "name", label: "form.medName", max: LIMITS.medName, wide: true },
  { field: "dosage", label: "form.dosage", max: LIMITS.medShort, wide: false },
  { field: "frequency", label: "form.frequency", max: LIMITS.medShort, wide: false },
  { field: "duration", label: "form.duration", max: LIMITS.medShort, wide: false },
  { field: "instructions", label: "form.instructions", max: LIMITS.instructions, wide: false },
] as const;

const PLACEHOLDERS = {
  name: "form.medNamePlaceholder",
  dosage: "form.dosagePlaceholder",
  frequency: "form.frequencyPlaceholder",
  duration: "form.durationPlaceholder",
  instructions: "form.instructionsPlaceholder",
} as const;

export function DoctorPatientRecordClient({
  patient,
  history,
  appointmentId,
}: DoctorPatientRecordClientProps) {
  const t = useTranslations("DoctorDashboard.patientRecord");
  const locale = useLocale();
  const isRtl = locale === "fa";
  const router = useRouter();
  const formId = useId();
  const [isPending, startTransition] = useTransition();

  const [symptoms, setSymptoms] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");
  const nextKey = useRef(1);
  const [rows, setRows] = useState<MedicationRow[]>(() => [emptyRow(0)]);
  // خطاها به صورت کلید i18n نگه‌داری و هنگام نمایش ترجمه می‌شوند
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [successMsg, setSuccessMsg] = useState(false);
  const [savedLocally, setSavedLocally] = useState<HistoryEntry[]>([]);
  const [lockedId, setLockedId] = useState<string | null>(null);

  const entries = mergeHistory<HistoryEntry>(history, savedLocally);
  const isAppointmentLocked = Boolean(
    appointmentId &&
      (lockedId === appointmentId ||
        entries.some((item) => item.appointment_id === appointmentId))
  );

  const isDirty = Boolean(
    symptoms.trim() ||
      diagnosis.trim() ||
      notes.trim() ||
      rows.some((r) => MED_FIELDS.some(({ field }) => r[field]?.trim()))
  );
  useUnsavedGuard(isDirty, t("form.unsavedWarning"));

  const displayName =
    !isRtl && patient.full_name_en ? patient.full_name_en : patient.full_name;
  const initials = displayName
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat(locale === "fa" ? "fa-AF" : "en-US", {
      timeZone: CLINIC_TIME_ZONE,
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));

  const tError = (raw: string) => {
    const key = `errors.${raw.replace(/^errors\./, "")}`;
    return t.has(key) ? t(key) : t("errors.invalidField");
  };

  const genderLabel = (gender: string | null) => {
    if (!gender) return "—";
    if (gender === "male") return t("gender.male");
    if (gender === "female") return t("gender.female");
    return t("gender.other");
  };

  const clearFieldError = (key: string) => {
    setSuccessMsg(false);
    setFieldErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const updateRow = (rowKey: number, field: keyof Medication, value: string) => {
    setRows((prev) =>
      prev.map((r) => (r.key === rowKey ? { ...r, [field]: value } : r))
    );
    setFormError(null);
    clearFieldError(medErrorKey(rowKey, field));
  };

  const addRow = () => {
    const key = nextKey.current++;
    setRows((prev) =>
      prev.length >= LIMITS.medications ? prev : [...prev, emptyRow(key)]
    );
  };

  const removeRow = (rowKey: number) => {
    const key = nextKey.current++;
    setRows((prev) => {
      const next = prev.filter((r) => r.key !== rowKey);
      return next.length ? next : [emptyRow(key)];
    });
    setFormError(null);
  };

  const showErrors = (errors: Record<string, string>) => {
    setFieldErrors(errors);
    setFormError(errors.diagnosis ?? Object.values(errors)[0] ?? "saveFailed");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAppointmentLocked || isPending) return;

    setFormError(null);
    setFieldErrors({});
    setSuccessMsg(false);

    const { medications, rowKeys, errors } = prepareMedications(rows);
    if (!diagnosis.trim()) errors.diagnosis = "diagnosisRequired";
    if (Object.keys(errors).length > 0) return showErrors(errors);

    const record = {
      symptoms: symptoms.trim() || null,
      diagnosis: diagnosis.trim(),
      notes: notes.trim() || null,
      medications,
    };

    startTransition(async () => {
      const outcome = await runAction(() =>
        createMedicalRecordAndPrescription({
          patientId: patient.id,
          appointmentId,
          ...record,
        })
      );

      // نتیجه نامعلوم: متن فرم می‌ماند و عمداً refresh نمی‌کنیم
      // (refresh ناموفق می‌تواند صفحه را از نو بارگیری کند)
      if (!outcome.ok) return setFormError("unknownOutcome");

      const res = outcome.value;
      if (!res.success) {
        if (res.fieldErrors && Object.keys(res.fieldErrors).length > 0) {
          return showErrors(
            mapServerErrors(res.fieldErrors as Record<string, string>, rowKeys)
          );
        }
        if (res.errorKey === "recordAlreadyExists" && appointmentId) {
          setLockedId(appointmentId);
          router.refresh();
        }
        return setFormError(res.errorKey ?? "saveFailed");
      }

      const { recordId } = res;
      if (recordId) {
        setSavedLocally((prev) => [
          { id: recordId, appointment_id: appointmentId, created_at: null, ...record },
          ...prev,
        ]);
      }
      setSymptoms("");
      setDiagnosis("");
      setNotes("");
      setRows([emptyRow(nextKey.current++)]);
      setSuccessMsg(true);
      if (appointmentId) setLockedId(appointmentId);
      router.refresh();
    });
  };

  const textFields = [
    { id: "symptoms", value: symptoms, set: setSymptoms, rows: 3, max: LIMITS.symptoms,
      label: "form.symptoms", placeholder: "form.symptomsPlaceholder" },
    { id: "diagnosis", value: diagnosis, set: setDiagnosis, rows: 2, max: LIMITS.diagnosis,
      label: "form.diagnosis", placeholder: "form.diagnosisPlaceholder" },
    { id: "notes", value: notes, set: setNotes, rows: 3, max: LIMITS.notes,
      label: "form.notes", placeholder: "form.notesPlaceholder" },
  ] as const;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/dashboard/doctor/patients"
          className="inline-flex items-center gap-1.5 rounded-xl border border-border/70 bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
          {t("backToList")}
        </Link>
        {appointmentId && (
          <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
            {t("linkedAppointment")}
          </span>
        )}
      </div>

      {/* هدر پروفایل مریض */}
      <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          {patient.avatar_url ? (
            <img
              src={patient.avatar_url}
              alt={displayName}
              className="h-16 w-16 rounded-full object-cover ring-2 ring-teal-500/25"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-600/15 text-lg font-bold text-teal-700 dark:text-teal-300">
              {initials || <User className="h-7 w-7" />}
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-1.5">
            <h1 className="truncate text-2xl font-bold tracking-tight text-foreground">
              {displayName}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span>
                {patient.age != null ? `${patient.age} ${t("years")}` : "—"}
                {" • "}
                {genderLabel(patient.gender)}
              </span>
              {patient.phone && (
                <span className="inline-flex items-center gap-1" dir="ltr">
                  <Phone className="h-3.5 w-3.5 text-teal-600" />
                  {patient.phone}
                </span>
              )}
              {patient.address && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-teal-600" />
                  {patient.address}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* فرم ثبت ویزیت جدید */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-2xl border border-border/70 bg-card p-5 shadow-xs xl:col-span-5"
        >
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
              <Stethoscope className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-foreground">
                {t("form.title")}
              </h2>
              <p className="text-xs text-muted-foreground">{t("form.subtitle")}</p>
            </div>
          </div>

          {isAppointmentLocked && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-emerald-200/70 bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-700 dark:border-emerald-800/50 dark:bg-emerald-950/40 dark:text-emerald-300"
            >
              <Lock className="h-3.5 w-3.5 shrink-0" />
              <span>{t("errors.recordAlreadyExists")}</span>
            </div>
          )}

          <fieldset
            disabled={isAppointmentLocked || isPending}
            className="space-y-5 disabled:opacity-60"
          >
            {textFields.map((f) => (
              <div key={f.id} className="space-y-1.5">
                <Label htmlFor={`${formId}-${f.id}`}>
                  {t(f.label)}
                  {f.id === "diagnosis" && <span className="text-rose-500"> *</span>}
                </Label>
                <textarea
                  id={`${formId}-${f.id}`}
                  value={f.value}
                  onChange={(e) => {
                    f.set(e.target.value);
                    setFormError(null);
                    clearFieldError(f.id);
                  }}
                  rows={f.rows}
                  maxLength={f.max}
                  required={f.id === "diagnosis"}
                  aria-invalid={Boolean(fieldErrors[f.id])}
                  placeholder={t(f.placeholder)}
                  className={cn(
                    "w-full rounded-xl border border-border/70 bg-background px-3 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:bg-input/30",
                    fieldErrors[f.id] && "border-rose-500 focus:border-rose-500"
                  )}
                />
                {fieldErrors[f.id] && (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {tError(fieldErrors[f.id])}
                  </p>
                )}
              </div>
            ))}

            {/* سازنده دارو */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-foreground">
                  {t("form.medications")}
                </h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addRow}
                  disabled={rows.length >= LIMITS.medications}
                  className="h-8 gap-1 rounded-xl text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {t("form.addMedication")}
                </Button>
              </div>
              {rows.length >= LIMITS.medications && (
                <p className="text-xs text-muted-foreground">
                  {t("form.medicationLimit", { max: LIMITS.medications })}
                </p>
              )}

              <AnimatePresence initial={false}>
                {rows.map((row, index) => (
                  <motion.div
                    key={row.key}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-2.5 overflow-hidden rounded-xl border border-border/60 bg-muted/30 p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-300">
                        <Pill className="h-3.5 w-3.5" />
                        {t("form.medicationN", { num: index + 1 })}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeRow(row.key)}
                        className="rounded-lg p-1 text-muted-foreground hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                        aria-label={t("form.removeMedication")}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {MED_FIELDS.map(({ field, label, max, wide }) => {
                        const id = `${formId}-med-${row.key}-${field}`;
                        const error = fieldErrors[medErrorKey(row.key, field)];
                        return (
                          <div key={field} className={cn("space-y-1", wide && "sm:col-span-2")}>
                            <Label htmlFor={id} className="text-xs">
                              {t(label)}
                            </Label>
                            <Input
                              id={id}
                              value={row[field] ?? ""}
                              maxLength={max}
                              aria-invalid={Boolean(error)}
                              onChange={(e) => updateRow(row.key, field, e.target.value)}
                              placeholder={t(PLACEHOLDERS[field])}
                              className={cn("rounded-xl", error && "border-rose-500")}
                            />
                            {error && (
                              <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                                {tError(error)}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </fieldset>

          {formError && (
            <div
              role="alert"
              className="flex w-full items-start gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>
                {tError(formError)}
                {formError === "unknownOutcome" && (
                  <a href="" target="_blank" rel="noopener" className="ms-1 underline">
                    {t("form.checkHistory")}
                  </a>
                )}
              </span>
            </div>
          )}
          {successMsg && (
            <p
              role="status"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {t("form.success")}
            </p>
          )}

          <Button
            type="submit"
            disabled={isAppointmentLocked || isPending || !diagnosis.trim()}
            className="h-10 w-full gap-1.5 rounded-xl bg-teal-600 text-white hover:bg-teal-700"
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileText className="h-4 w-4" />
            )}
            {t("form.submit")}
          </Button>
        </form>

        {/* تاریخچه پرونده */}
        <div className="space-y-4 xl:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">
              {t("history.title")}
            </h2>
            <span className="text-xs text-muted-foreground">
              {t("history.count", { count: entries.length })}
            </span>
          </div>

          {entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-card py-16 text-center">
              <FileText className="mb-3 h-10 w-10 text-teal-600/40" />
              <p className="text-sm font-medium text-foreground">
                {t("history.empty")}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t("history.emptyHint")}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {entries.map((record, index) => (
                <motion.article
                  key={record.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.04, 0.24) }}
                  className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-foreground">
                      {record.diagnosis}
                    </h3>
                    <span className="text-[11px] text-muted-foreground">
                      {record.created_at ? (
                        <time dateTime={record.created_at}>
                          {formatDate(record.created_at)}
                        </time>
                      ) : (
                        t("history.justSaved")
                      )}
                    </span>
                  </div>

                  <div className="space-y-2 rounded-xl bg-muted/40 p-3.5 text-sm">
                    {record.symptoms && (
                      <p className="text-xs text-muted-foreground">
                        <span className="font-semibold text-foreground/80">
                          {t("history.symptoms")}:{" "}
                        </span>
                        {record.symptoms}
                      </p>
                    )}
                    {record.notes && (
                      <p className="text-xs leading-relaxed text-foreground/90">
                        <span className="font-semibold text-foreground/80">
                          {t("history.notes")}:{" "}
                        </span>
                        {record.notes}
                      </p>
                    )}
                  </div>

                  {record.medications.length > 0 && (
                    <div className="mt-3 space-y-2">
                      <p className="text-xs font-semibold text-teal-700 dark:text-teal-300">
                        {t("history.prescription")}
                      </p>
                      <ul className="space-y-1.5">
                        {record.medications.map((med, i) => (
                          <li
                            key={`${record.id}-med-${i}`}
                            className="rounded-xl border border-border/50 bg-background/70 px-3 py-2 text-xs"
                          >
                            <p className="font-semibold text-foreground">{med.name}</p>
                            <p className="mt-0.5 text-muted-foreground">
                              {[med.dosage, med.frequency, med.duration]
                                .filter(Boolean)
                                .join(" • ")}
                            </p>
                            {med.instructions && (
                              <p className="mt-0.5 text-muted-foreground/90">
                                {med.instructions}
                              </p>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
