import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { getLanguage, routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  // Static export has no middleware, so the locale is resolved from the
  // `[locale]` route segment (populated via `setRequestLocale` in the
  // locale layout) instead of from a request header.
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  // Routing locales encode both language and country (e.g. "de-at"), but
  // UI copy only ever varies by language - there is no German-for-Austria
  // vs. German-for-Germany translation. Keeping `messages/en.json` and
  // `messages/de.json` as the only message files (rather than adding
  // "de-at.json"/"de-de.json" duplicates) avoids maintaining four copies of
  // identical strings, so the message bundle is picked by language only.
  const language = getLanguage(locale);

  return {
    locale,
    messages: (await import(`../../messages/${language}.json`)).default,
  };
});
