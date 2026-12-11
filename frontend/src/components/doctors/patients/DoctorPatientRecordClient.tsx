"use client";

import React, { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "@/i18n/routing";
import {
  createMedicalRecordAndPrescription,
  type MedicationInput,
} from "@/actions/doctor-records";
import {
  ArrowRight,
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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

export interface PatientMedication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

export interface PatientMedicalHistoryItem {
  id: string;
  appointment_id: string | null;
  symptoms: string | null;
  diagnosis: string;
  notes: string | null;
  created_at: string;
  medications: PatientMedication[];
}

interface DoctorPatientRecordClientProps {
  patient: PatientRecordProfile;
  history: PatientMedicalHistoryItem[];
  appointmentId: string | null;
}

const emptyMed = (): MedicationInput => ({
  name: "",
  dosage: "",
  frequency: "",
  duration: "",
  instructions: "",
});

export function DoctorPatientRecordClient({
  patient,
  history,
  appointmentId,
}: DoctorPatientRecordClientProps) {
  const t = useTranslations("DoctorDashboard.patientRecord");
  const locale = useLocale();
  const isRtl = locale === "fa";
  const [isPending, startTransition] = useTransition();

  const [symptoms, setSymptoms] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");
  const [medications, setMedications] = useState<MedicationInput[]>([emptyMed()]);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [successMsg, setSuccessMsg] = useState(false);
  const [localHistory, setLocalHistory] =
    useState<PatientMedicalHistoryItem[]>(history);
  const [isAppointmentLocked, setIsAppointmentLocked] = useState(() =>
    Boolean(
      appointmentId && history.some((item) => item.appointment_id === appointmentId)
    )
  );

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
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));

  const genderLabel = (gender: string | null) => {
    if (!gender) return "—";
    if (gender === "male") return t("gender.male");
    if (gender === "female") return t("gender.female");
    return t("gender.other");
  };

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const updateMed = (
    index: number,
    field: keyof MedicationInput,
    value: string
  ) => {
    setMedications((prev) =>
      prev.map((med, i) => (i === index ? { ...med, [field]: value } : med))
    );
    clearFieldError(`medications.${index}.${field}`);
  };

  const addMed = () => setMedications((prev) => [...prev, emptyMed()]);
  const removeMed = (index: number) => {
    setMedications((prev) =>
      prev.length <= 1 ? [emptyMed()] : prev.filter((_, i) => i !== index)
    );
    setFieldErrors((prev) => {
      const next: Record<string, string> = {};
      for (const [k, v] of Object.entries(prev)) {
        if (!k.startsWith("medications.")) next[k] = v;
      }
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAppointmentLocked) return;

    setFormError(null);
    setFieldErrors({});
    setSuccessMsg(false);

    // نگاشت اندیس داروهای غیرخالی به اندیس واقعی آن‌ها در آرایه‌ی فرم
    const cleanedEntries: { uiIndex: number; med: MedicationInput }[] = [];
    medications.forEach((m, uiIndex) => {
      const cleaned: MedicationInput = {
        name: m.name.trim(),
        dosage: m.dosage.trim(),
        frequency: m.frequency.trim(),
        duration: m.duration.trim(),
        instructions: m.instructions?.trim() || undefined,
      };
      if (
        cleaned.name ||
        cleaned.dosage ||
        cleaned.frequency ||
        cleaned.duration ||
        cleaned.instructions
      ) {
        cleanedEntries.push({ uiIndex, med: cleaned });
      }
    });

    const cleanedMeds = cleanedEntries.map((entry) => entry.med);

    startTransition(async () => {
      const res = await createMedicalRecordAndPrescription({
        patientId: patient.id,
        appointmentId,
        symptoms: symptoms.trim() || null,
        diagnosis: diagnosis.trim(),
        notes: notes.trim() || null,
        medications: cleanedMeds,
      });

      if (!res.success) {
        if (res.fieldErrors && Object.keys(res.fieldErrors).length > 0) {
          const mappedErrors: Record<string, string> = {};
          const medErrorMessages: string[] = [];

          for (const [rawKey, message] of Object.entries(res.fieldErrors)) {
            const medMatch = rawKey.match(/^medications\.(\d+)\.(.+)$/);
            if (medMatch) {
              const cleanedIdx = Number(medMatch[1]);
              const fieldName = medMatch[2];
              const uiIndex = cleanedEntries[cleanedIdx]?.uiIndex ?? cleanedIdx;
              mappedErrors[`medications.${uiIndex}.${fieldName}`] = message;
              medErrorMessages.push(message);
            } else {
              mappedErrors[rawKey] = message;
            }
          }

          setFieldErrors(mappedErrors);

          if (mappedErrors.diagnosis) {
            setFormError(mappedErrors.diagnosis || t("errors.diagnosisRequired"));
          } else if (medErrorMessages.length > 0) {
            setFormError(medErrorMessages[0]);
          } else {
            const firstMsg = Object.values(mappedErrors)[0];
            setFormError(firstMsg || t("errors.saveFailed"));
          }
          return;
        }

        if (res.errorKey === "recordAlreadyExists" && appointmentId) {
          setIsAppointmentLocked(true);
        }

        setFormError(
          res.errorKey ? t(`errors.${res.errorKey}`) : t("errors.saveFailed")
        );
        return;
      }

      setLocalHistory((prev) => [
        {
          id: res.recordId ?? crypto.randomUUID(),
          appointment_id: appointmentId,
          symptoms: symptoms.trim() || null,
          diagnosis: diagnosis.trim(),
          notes: notes.trim() || null,
          created_at: new Date().toISOString(),
          medications: cleanedMeds,
        },
        ...prev,
      ]);

      setSymptoms("");
      setDiagnosis("");
      setNotes("");
      setMedications([emptyMed()]);
      setFieldErrors({});
      setSuccessMsg(true);

      if (appointmentId) {
        setIsAppointmentLocked(true);
      }
    });
  };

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
          <ArrowRight className={cn("h-3.5 w-3.5", !isRtl && "rotate-180")} />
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
            <div className="space-y-1.5">
              <Label htmlFor="symptoms">{t("form.symptoms")}</Label>
              <textarea
                id="symptoms"
                value={symptoms}
                onChange={(e) => {
                  setSymptoms(e.target.value);
                  clearFieldError("symptoms");
                }}
                rows={3}
                placeholder={t("form.symptomsPlaceholder")}
                className="w-full rounded-xl border border-border/70 bg-background px-3 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:bg-input/30"
              />
              {fieldErrors.symptoms && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {fieldErrors.symptoms}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="diagnosis">
                {t("form.diagnosis")}{" "}
                <span className="text-rose-500">*</span>
              </Label>
              <textarea
                id="diagnosis"
                value={diagnosis}
                onChange={(e) => {
                  setDiagnosis(e.target.value);
                  clearFieldError("diagnosis");
                }}
                rows={2}
                required
                placeholder={t("form.diagnosisPlaceholder")}
                className={cn(
                  "w-full rounded-xl border border-border/70 bg-background px-3 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:bg-input/30",
                  fieldErrors.diagnosis && "border-rose-500 focus:border-rose-500"
                )}
              />
              {fieldErrors.diagnosis && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {fieldErrors.diagnosis}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes">{t("form.notes")}</Label>
              <textarea
                id="notes"
                value={notes}
                onChange={(e) => {
                  setNotes(e.target.value);
                  clearFieldError("notes");
                }}
                rows={3}
                placeholder={t("form.notesPlaceholder")}
                className="w-full rounded-xl border border-border/70 bg-background px-3 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:bg-input/30"
              />
              {fieldErrors.notes && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {fieldErrors.notes}
                </p>
              )}
            </div>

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
                  onClick={addMed}
                  className="h-8 gap-1 rounded-xl text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {t("form.addMedication")}
                </Button>
              </div>

              <AnimatePresence initial={false}>
                {medications.map((med, index) => {
                  const nameErr = fieldErrors[`medications.${index}.name`];
                  const dosageErr = fieldErrors[`medications.${index}.dosage`];
                  const freqErr = fieldErrors[`medications.${index}.frequency`];
                  const durationErr = fieldErrors[`medications.${index}.duration`];
                  const instructionsErr =
                    fieldErrors[`medications.${index}.instructions`];

                  return (
                    <motion.div
                      key={index}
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
                          onClick={() => removeMed(index)}
                          className="rounded-lg p-1 text-muted-foreground hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                          aria-label={t("form.removeMedication")}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <div className="space-y-1 sm:col-span-2">
                          <Label className="text-xs">{t("form.medName")}</Label>
                          <Input
                            value={med.name}
                            onChange={(e) =>
                              updateMed(index, "name", e.target.value)
                            }
                            placeholder={t("form.medNamePlaceholder")}
                            className={cn(
                              "rounded-xl",
                              nameErr && "border-rose-500"
                            )}
                          />
                          {nameErr && (
                            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                              {nameErr}
                            </p>
                          )}
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">{t("form.dosage")}</Label>
                          <Input
                            value={med.dosage}
                            onChange={(e) =>
                              updateMed(index, "dosage", e.target.value)
                            }
                            placeholder={t("form.dosagePlaceholder")}
                            className={cn(
                              "rounded-xl",
                              dosageErr && "border-rose-500"
                            )}
                          />
                          {dosageErr && (
                            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                              {dosageErr}
                            </p>
                          )}
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">{t("form.frequency")}</Label>
                          <Input
                            value={med.frequency}
                            onChange={(e) =>
                              updateMed(index, "frequency", e.target.value)
                            }
                            placeholder={t("form.frequencyPlaceholder")}
                            className={cn(
                              "rounded-xl",
                              freqErr && "border-rose-500"
                            )}
                          />
                          {freqErr && (
                            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                              {freqErr}
                            </p>
                          )}
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">{t("form.duration")}</Label>
                          <Input
                            value={med.duration}
                            onChange={(e) =>
                              updateMed(index, "duration", e.target.value)
                            }
                            placeholder={t("form.durationPlaceholder")}
                            className={cn(
                              "rounded-xl",
                              durationErr && "border-rose-500"
                            )}
                          />
                          {durationErr && (
                            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                              {durationErr}
                            </p>
                          )}
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">
                            {t("form.instructions")}
                          </Label>
                          <Input
                            value={med.instructions ?? ""}
                            onChange={(e) =>
                              updateMed(index, "instructions", e.target.value)
                            }
                            placeholder={t("form.instructionsPlaceholder")}
                            className={cn(
                              "rounded-xl",
                              instructionsErr && "border-rose-500"
                            )}
                          />
                          {instructionsErr && (
                            <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                              {instructionsErr}
                            </p>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </fieldset>

          {formError && (
            <p
              role="alert"
              className="inline-flex w-full items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {formError}
            </p>
          )}
          {successMsg && (
            <p className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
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
              {t("history.count", { count: localHistory.length })}
            </span>
          </div>

          {localHistory.length === 0 ? (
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
              {localHistory.map((record, index) => (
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
                    <time className="text-[11px] text-muted-foreground">
                      {formatDate(record.created_at)}
                    </time>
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
                            <p className="font-semibold text-foreground">
                              {med.name}
                            </p>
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