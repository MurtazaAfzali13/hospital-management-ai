import { use } from "react";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default function HomePage({ params }: HomePageProps) {
  const { locale } = use(params);
  setRequestLocale(locale);

  const t = useTranslations("Common");

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">{t("appName")}</h1>
    </main>
  );
}