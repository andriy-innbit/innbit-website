import type { MetadataRoute } from "next";
import { routing } from "@/lib/i18n/routing";
import { allPathnames } from "@/lib/routes";
import { localizedUrl } from "@/lib/seo";

// Required for static export - this route has no dynamic input, so it can
// be rendered once at build time into a plain sitemap.xml file.
export const dynamic = "force-static";

/**
 * Generates sitemap.xml from the actual route list (lib/routes.ts) instead
 * of a hand-maintained copy, for every pathname and every combined
 * country+language locale, with hreflang alternates so search engines
 * understand the de-at/de-de/en-at/en-de pairing.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return allPathnames.flatMap((pathname) =>
    routing.locales.map((locale) => ({
      url: localizedUrl(locale, pathname),
      alternates: {
        languages: Object.fromEntries(
          routing.locales.map((loc) => [loc, localizedUrl(loc, pathname)]),
        ),
      },
    })),
  );
}
