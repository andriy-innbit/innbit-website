import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Required for static export - this route has no dynamic input, so it can
// be rendered once at build time into a plain robots.txt file.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Campaign pages (see `app/campaigns/[slug]/page.tsx`) are
      // independent marketing one-offs, not part of the main site's
      // sitemap/nav - this only tells well-behaved crawlers not to index
      // them by default, it does not block direct link-sharing.
      disallow: ["/campaigns"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
