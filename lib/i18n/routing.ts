import { defineRouting } from "next-intl/routing";

/**
 * Path-based locales (`/de-at/...`, `/de-de/...`, ...) so every URL is
 * SEO/LLM crawlable. Each locale hyphenates a language and a country
 * ("de-at" = German language, Austria) instead of language alone, because
 * step 2 needs country-specific content (disposal process, shipping
 * provider, documents) in addition to the language. next-intl treats
 * locales as opaque strings matched against the `[locale]` route segment,
 * so hyphenated codes work without any extra configuration.
 */
export const routing = defineRouting({
  locales: ["de-at", "de-de", "en-at", "en-de"],
  // innbit is headquartered in Austria and Austria is its home market, so
  // "de-at" (German, Austria) is the default locale. ("de-de" would be the
  // alternative if Germany turns out to be the primary market instead.)
  defaultLocale: "de-at",
});

export type AppLocale = (typeof routing.locales)[number];

/** The two supported UI languages, independent of country. */
export type AppLanguage = "de" | "en";

/** The two supported countries, independent of language. */
export type AppCountry = "at" | "de";

/** Given a combined locale like "de-at", returns its language part ("de"). */
export function getLanguage(locale: AppLocale): AppLanguage {
  return locale.split("-")[0] as AppLanguage;
}

/** Given a combined locale like "de-at", returns its country part ("at"). */
export function getCountry(locale: AppLocale): AppCountry {
  return locale.split("-")[1] as AppCountry;
}
