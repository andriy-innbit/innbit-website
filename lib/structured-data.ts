import type { AppLocale } from "./i18n/routing";
import { localizedUrl, SITE_NAME } from "./seo";

/**
 * Site-wide Organization schema, rendered once per page via the layout.
 * innbit is Austria-based per this project's domain decisions, but no
 * precise street address is available in this sandbox, so this uses only
 * a country-level `address` as a reasonable approximation, without
 * fabricating street-level details.
 */
export function organizationJsonLd(locale: AppLocale) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: localizedUrl(locale, "/"),
    email: "info@innbit.io",
    address: {
      "@type": "PostalAddress",
      addressCountry: "AT",
    },
  };
}
