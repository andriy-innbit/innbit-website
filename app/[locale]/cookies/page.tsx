import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, type AppLocale } from "@/lib/i18n/routing";
import { buildMetadata } from "@/lib/seo";
import { LegalContent } from "@/components/LegalContent";
import { ManageCookiesButton } from "@/components/ManageCookiesButton";

// Mirrors `app/[locale]/pricing/page.tsx`'s static-export pattern: every
// combined country+language locale gets its own prerendered page.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/cookies">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "legal.cookies" });

  return buildMetadata({
    locale: locale as AppLocale,
    pathname: "/cookies",
    title: t("title"),
    description: t("intro"),
  });
}

export default async function CookiesPage({
  params,
}: PageProps<"/[locale]/cookies">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("legal.cookies");

  return (
    <LegalContent title={t("title")} intro={t("intro")} sections={t.raw("sections")}>
      <ManageCookiesButton label={t("manageCta")} note={t("manageNote")} />
    </LegalContent>
  );
}
