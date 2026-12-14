import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { campaigns, getCampaign } from "@/content/campaigns";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { WebinarForm } from "@/components/WebinarForm";

// This route lives outside the `[locale]` segment (see `app/campaigns/
// layout.tsx`), so it is not part of the locale-prefixed sitemap/hreflang
// machinery in `lib/seo.ts` - a small one-off metadata builder below
// covers the title/description/OG tags this page still needs for direct
// link-sharing, without forcing a locale onto a page that doesn't have one.
export function generateStaticParams() {
  return campaigns.map((campaign) => ({ slug: campaign.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/campaigns/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const campaign = getCampaign(slug);

  if (!campaign) {
    return { title: "Not found" };
  }

  const url = `${SITE_URL}/campaigns/${campaign.slug}/`;

  return {
    title: campaign.title,
    description: campaign.metaDescription,
    // Campaign pages are deliberately excluded from `lib/routes.ts` /
    // `app/sitemap.ts` (see `app/robots.ts`'s disallow rule) - this is a
    // belt-and-suspenders signal for crawlers that happen to reach the
    // page via a shared link anyway.
    robots: { index: false, follow: false },
    alternates: { canonical: url },
    openGraph: {
      title: campaign.title,
      description: campaign.metaDescription,
      url,
      siteName: SITE_NAME,
      locale: "en",
      type: "website",
      images: [{ url: `${SITE_URL}/images/brand/innbit-logo-main.png` }],
    },
    twitter: {
      card: "summary",
      title: campaign.title,
      description: campaign.metaDescription,
    },
  };
}

export default async function CampaignPage({
  params,
}: PageProps<"/campaigns/[slug]">) {
  const { slug } = await params;
  const campaign = getCampaign(slug);

  if (!campaign) {
    notFound();
  }

  return (
    <main>
      <section className="bg-brand-primary px-4 py-16 text-white sm:px-8 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <Image
            src="/images/brand/innbit-logo-white.png"
            alt={campaign.heroImageAlt ?? "innbit"}
            width={600}
            height={122}
            priority
            className="mx-auto mb-8 h-8 w-auto sm:h-9"
          />
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {campaign.title}
          </h1>
          <p className="mt-4 text-base text-white/90 sm:text-lg">
            {campaign.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-2xl px-4 py-12 sm:px-8 sm:py-16">
        <ul className="flex flex-col gap-8">
          {campaign.sections.map((section) => (
            <li key={section.heading}>
              <h2 className="text-xl font-semibold text-brand-primary">
                {section.heading}
              </h2>
              <p className="mt-2 text-brand-text">{section.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-brand-surface px-4 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-md rounded-lg border border-brand-border bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-semibold text-brand-primary">
            {campaign.formHeading}
          </h2>
          <p className="mt-2 text-sm text-brand-text">
            {campaign.formSubheading}
          </p>
          <WebinarForm source="webinar" campaignSlug={campaign.slug} />
        </div>
      </section>
    </main>
  );
}
