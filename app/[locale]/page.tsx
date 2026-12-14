import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { AppLocale } from "@/lib/i18n/routing";
import { buildMetadata, SITE_NAME } from "@/lib/seo";
import { HeroVariantB } from "@/components/hero/HeroVariantB";
import { ValueProps } from "@/components/sections/ValueProps";
import { AppShowcase } from "@/components/sections/AppShowcase";
import { DisposalExplainer } from "@/components/sections/DisposalExplainer";
import { Pricing } from "@/components/sections/Pricing";

// Two above-the-fold hero directions were prototyped for this step
// (components/hero/HeroVariantA.tsx and HeroVariantB.tsx) and compared via
// `npm run dev`. Variant B (split layout, single "start free trial" CTA,
// illustrative dashboard graphic) was judged the stronger mobile-first
// direction - it states the concrete value proposition (equipment +
// compliance/disposal + operations) instead of a single generic line.
// Variant A is kept in the repo for traceability but is not rendered here.
export async function generateMetadata({
  params,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home.heroB" });
  const tValueProps = await getTranslations({
    locale,
    namespace: "sections.valueProps",
  });

  // The hero's subtitle alone no longer reflects everything on the page
  // now that value props, the app showcase, disposal and pricing are all
  // rendered below it - so the meta description combines the hero's value
  // proposition with the value-props section's own summary.
  //
  // Unlike every other route, the home page is the layout's own index
  // route rather than a deeper nested segment, so `app/[locale]/layout.tsx`'s
  // title template (`%s - ${title}`) never gets applied to it - the suffix
  // has to be spelled out here explicitly, or the tab title would just say
  // "Home" with no brand name.
  return buildMetadata({
    locale: locale as AppLocale,
    pathname: "/",
    title: `Home - ${SITE_NAME}`,
    description: `${t("subtitle")} ${tValueProps("subheading")}`,
  });
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <HeroVariantB />
      <ValueProps />
      <AppShowcase />
      <DisposalExplainer />
      <Pricing />
    </>
  );
}
