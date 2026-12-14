/**
 * Every locale-relative pathname the site actually generates - used by
 * `app/sitemap.ts` so the sitemap always matches the real route list
 * instead of a hand-maintained copy. `scripts/generate-llms-txt.mjs`
 * mirrors this list manually, since it runs as a plain Node script outside
 * the TS/path-alias setup this file relies on.
 */
export const allPathnames = [
  "/",
  "/disposal",
  "/pricing",
  "/imprint",
  "/terms",
  "/privacy",
  "/cookies",
];
