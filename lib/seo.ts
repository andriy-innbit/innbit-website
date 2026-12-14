import type { Metadata } from "next";
import { routing, type AppLocale } from "./i18n/routing";

/**
 * This draft never gets deployed to a real domain, so a placeholder site URL
 * is used for canonical/OG URLs and the sitemap - override with the real
 * domain via NEXT_PUBLIC_SITE_URL once one is assigned.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://innbit-draft.innbit.dev"
).replace(/\/$/, "");

export const SITE_NAME = "innbit";

/** Builds an absolute, locale-prefixed, trailing-slash URL for a pathname. */
export function localizedUrl(locale: AppLocale, pathname: string): string {
  const cleanPath = pathname === "/" ? "" : pathname.replace(/^\/|\/$/g, "");
  const suffix = cleanPath ? `/${cleanPath}/` : "/";
  return `${SITE_URL}/${locale}${suffix}`;
}

type BuildMetadataArgs = {
  locale: AppLocale;
  /** Locale-relative pathname, e.g. "/pricing". */
  pathname: string;
  title: string;
  description: string;
  /** Absolute or site-relative image URL, e.g. "/images/brand/innbit-logo-main.png". */
  image?: string;
};

/**
 * Builds consistent per-route metadata: canonical URL, hreflang alternates
 * for every locale, and Open Graph / Twitter tags - reused by every page's
 * `generateMetadata` so none of them have to repeat this boilerplate.
 */
export function buildMetadata({
  locale,
  pathname,
  title,
  description,
  image,
}: BuildMetadataArgs): Metadata {
  const url = localizedUrl(locale, pathname);
  const languages = Object.fromEntries(
    routing.locales.map((loc) => [loc, localizedUrl(loc, pathname)]),
  );
  const images = image ? [{ url: `${SITE_URL}${image}` }] : undefined;

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale,
      type: "website",
      images,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      images,
    },
  };
}
