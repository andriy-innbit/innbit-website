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
}: PageProps<"/[locale]/terms">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "legal.terms" });

  return buildMetadata({
    locale: locale as AppLocale,
    pathname: "/terms",
    title: t("title"),
    description: t("intro"),
  });
}

export default async function TermsPage({
  params,
}: PageProps<"/[locale]/terms">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("legal.terms");

  return (
    <LegalContent
      title={t("title")}
      intro={t("intro")}
      note={t("note")}
      sections={t.raw("sections")}
    />
  );
}
