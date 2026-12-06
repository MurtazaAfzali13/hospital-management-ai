import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { FileText, Stethoscope } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

interface MedicalNotesPageProps {
  params: Promise<{ locale: string }>;
}

export default async function PatientMedicalNotesPage({
  params,
}: MedicalNotesPageProps) {
  const { locale } = await params;
  const t = await getTranslations("patientMedicalNotes");
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  const { data: records } = await supabase
    .from("medical_records")
    .select(
      `
      id,
      symptoms,
      diagnosis,
      notes,
      created_at,
      doctors (
        specialty,
        specialty_en,
        profiles (
          full_name,
          full_name_en
        )
      )
    `
    )
    .eq("patient_id", user.id)
    .order("created_at", { ascending: false });

  const list = records ?? [];

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat(locale === "fa" ? "fa-AF" : "en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    }).format(new Date(iso));

  if (list.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-teal-100/60 bg-white p-12 text-center shadow-sm">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
          <FileText className="h-6 w-6" />
        </div>
        <h2 className="text-sm font-bold text-slate-900">{t("emptyTitle")}</h2>
        <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
          {t("emptyDesc")}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {list.map((record: any) => {
        const docProfile = record.doctors?.profiles;
        const doctorName =
          locale === "en" && docProfile?.full_name_en
            ? docProfile.full_name_en
            : docProfile?.full_name ?? "Doctor";

        const specialty =
          locale === "en" && record.doctors?.specialty_en
            ? record.doctors.specialty_en
            : record.doctors?.specialty ?? "";

        const initials =
          doctorName
            .replace(/^Dr\.?\s*/i, "")
            .trim()
            .split(" ")
            .slice(0, 2)
            .map((p: string) => p[0]?.toUpperCase() || "")
            .join("") || "DR";

        return (
          <article
            key={record.id}
            className="rounded-3xl border border-teal-100/60 bg-white p-5 shadow-sm"
          >
            {/* Header: Initials + Doctor Name + Specialty & Date */}
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-50 text-xs font-bold text-teal-800 border border-teal-100">
                {initials}
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-slate-900">
                  {doctorName}
                </h3>
                <p className="truncate text-xs text-slate-500">
                  {specialty} • {formatDate(record.created_at)}
                </p>
              </div>
            </div>

            {/* Body: Soft Note Box */}
            <div className="mt-4 space-y-2.5 rounded-2xl bg-slate-100/75 p-4 text-sm text-slate-700">
              <div className="flex items-start gap-2">
                <Stethoscope className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                <div>
                  <span className="text-xs font-semibold text-slate-500">
                    {t("diagnosis")}:{" "}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {record.diagnosis}
                  </span>
                </div>
              </div>

              {record.symptoms && (
                <p className="text-xs text-slate-600">
                  <span className="font-semibold text-slate-700">
                    {t("symptoms")}:{" "}
                  </span>
                  {record.symptoms}
                </p>
              )}

              {record.notes && (
                <p className="border-t border-slate-200/70 pt-2.5 text-sm leading-relaxed text-slate-800">
                  {record.notes}
                </p>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}