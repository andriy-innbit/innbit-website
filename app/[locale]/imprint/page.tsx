import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, type AppLocale } from "@/lib/i18n/routing";
import { buildMetadata } from "@/lib/seo";
import { LegalContent } from "@/components/LegalContent";

// Mirrors `app/[locale]/pricing/page.tsx`'s static-export pattern: every
// combined country+language locale gets its own prerendered page.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/imprint">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "legal.imprint" });

  return buildMetadata({
    locale: locale as AppLocale,
    pathname: "/imprint",
    title: t("title"),
    description: t("intro"),
  });
}

export default async function ImprintPage({
  params,
}: PageProps<"/[locale]/imprint">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("legal.imprint");

  return (
    <LegalContent
      title={t("title")}
      intro={t("intro")}
      sections={t.raw("sections")}
    />
  );
}
