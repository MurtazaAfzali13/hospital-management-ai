import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PatientShell } from "@/components/patient/PatientShell";

interface PatientLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function PatientLayout({
  children,
  params,
}: PatientLayoutProps) {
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
    .select("full_name, full_name_en, role")
    .eq("id", user.id)
    .single();

  const displayName =
    locale === "en" && profile?.full_name_en
      ? profile.full_name_en
      : profile?.full_name || user.email?.split("@")[0] || "Patient";

  return (
    <PatientShell fullName={displayName} email={user.email || ""}>
      {children}
    </PatientShell>
  );
}