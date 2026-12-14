/**
 * Standalone marketing campaign pages (webinars, trade fairs, etc.), each
 * rendered at a plain, unprefixed "/campaigns/<slug>" URL outside the
 * `[locale]` segment - see `app/campaigns/[slug]/page.tsx`. Unlike the rest
 * of the site, these are written in a single language (English) rather than
 * localized per `AppLanguage`, since each one is a one-off, directly-shared
 * marketing asset rather than part of the core bilingual site.
 */
export interface Campaign {
  slug: string;
  title: string;
  subtitle: string;
  heroImageAlt?: string;
  /** Flexible body sections rendered in order below the hero. */
  sections: { heading: string; body: string }[];
  formHeading: string;
  formSubheading: string;
  metaDescription: string;
}

export const campaigns: Campaign[] = [
  {
    slug: "webinar-practice-compliance-2026",
    title: "Free webinar: Staying compliant with disposal documentation",
    subtitle:
      "A 45-minute session for dental and medical practices on keeping equipment disposal and compliance records audit-ready - live with the innbit team.",
    heroImageAlt: "innbit",
    sections: [
      {
        heading: "What you'll learn",
        body: "How to track equipment disposal end-to-end, generate a compliant Entsorgungsbestätigung (disposal confirmation), and avoid the most common documentation gaps that come up in practice audits.",
      },
      {
        heading: "Who it's for",
        body: "Practice owners, office managers, and compliance leads at dental or medical practices in Austria or Germany who are responsible for equipment records and disposal paperwork.",
      },
      {
        heading: "Date & time",
        body: "Thursday, 12 February 2026 - 14:00 CET (45 minutes, including Q&A). A recording will be sent to everyone who registers.",
      },
    ],
    formHeading: "Save your spot",
    formSubheading:
      "Enter your details below and we'll send you the calendar invite and join link.",
    metaDescription:
      "Join innbit's free 45-minute webinar on staying compliant with disposal documentation for your dental or medical practice. Thursday, 12 February 2026.",
  },
];

/** Looks up a single campaign by its URL slug, or `undefined` if unknown. */
export function getCampaign(slug: string): Campaign | undefined {
  return campaigns.find((campaign) => campaign.slug === slug);
}
