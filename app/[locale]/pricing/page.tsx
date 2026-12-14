import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, type AppLocale } from "@/lib/i18n/routing";
import { buildMetadata } from "@/lib/seo";
import { Pricing } from "@/components/sections/Pricing";

// Mirrors `app/[locale]/disposal/page.tsx`'s static-export pattern: every
// combined country+language locale gets its own prerendered page.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// A dedicated route (rather than only the home page's embedded `#pricing`
// anchor) so the pricing section has a stable, directly linkable and
// SEO-indexable URL - the home page still embeds the same `Pricing`
// component for a good landing-page scroll order, this mild duplication
// is fine for a draft.
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/pricing">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pricing" });

  return buildMetadata({
    locale: locale as AppLocale,
    pathname: "/pricing",
    title: t("heading"),
    description: t("subheading"),
  });
}

export default async function PricingPage({
  params,
}: PageProps<"/[locale]/pricing">) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <Pricing />;
}
