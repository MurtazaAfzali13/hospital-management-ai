import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/patient/ProfileForm";

interface PatientProfilePageProps {
  params: Promise<{ locale: string }>;
}

export default async function PatientProfilePage({
  params,
}: PatientProfilePageProps) {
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
    .select(
      "full_name, full_name_en, phone, tazkira_number, age, gender, address"
    )
    .eq("id", user.id)
    .single();

  return (
    <ProfileForm
      email={user.email ?? ""}
      initialData={{
        full_name: profile?.full_name ?? "",
        full_name_en: profile?.full_name_en ?? null,
        phone: profile?.phone ?? null,
        tazkira_number: profile?.tazkira_number ?? null,
        age: profile?.age ?? null,
        gender: profile?.gender ?? null,
        address: profile?.address ?? null,
      }}
    />
  );
}