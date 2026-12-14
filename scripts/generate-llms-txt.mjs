#!/usr/bin/env node
/**
 * Generates /llms.txt following the llmstxt.org format (H1 title, blockquote
 * summary, H2 sections of markdown links with descriptions), so LLM agents
 * can discover and understand the site without crawling every page.
 *
 * This mirrors the route list in lib/routes.ts by hand, rather than
 * importing that TypeScript file directly, since this script runs as a
 * plain Node script outside the project's path-alias setup.
 *
 * Usage: node scripts/generate-llms-txt.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = path.join(__dirname, "..", "public", "llms.txt");

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://innbit-draft.innbit.dev"
).replace(/\/$/, "");

// This site uses combined country+language locales (de-at, de-de, en-at,
// en-de), not plain language codes - "en-at" is picked as the one
// representative locale for every link below; the other three combined
// locales exist too, just swap the segment (e.g. "de-at", "de-de", "en-de").
const REPRESENTATIVE_LOCALE = "en-at";

function url(pathname) {
  return `${SITE_URL}/${REPRESENTATIVE_LOCALE}${pathname === "/" ? "/" : `${pathname}/`}`;
}

const sections = [
  {
    title: "Home & Value Props",
    links: [
      { pathname: "/", title: "Home", description: "innbit's value proposition: equipment management, compliance & disposal documentation, multi-practice/multi-user support, and a GDPR-compliant cloud platform for dental and medical practices." },
    ],
  },
  {
    title: "Disposal",
    links: [
      { pathname: "/disposal", title: "Disposal & Entsorgungsbestätigung", description: "Country-specific disposal process for practice equipment and waste (Austria and Germany supported, France coming soon), including the shipping label/provider, accompanying document, and the Entsorgungsbestätigung (disposal confirmation) issued once processing is complete." },
    ],
  },
  {
    title: "Pricing",
    links: [
      { pathname: "/pricing", title: "Pricing", description: "innbit's pricing tiers: Lite (free, 1 user, disposal only), Compact (EUR 49/month, up to 2 users), Standard (EUR 69/month, up to 5 users), Extended (EUR 99/month, up to 10 users) - all excluding VAT, with enterprise/custom pricing available on request." },
    ],
  },
];

function render() {
  const lines = [];
  lines.push("# innbit");
  lines.push("");
  lines.push(
    "> innbit is the GDPR-compliant cloud platform for equipment and operations management in dental and medical practices - manage equipment, keep disposal/compliance documentation complete, and run day-to-day operations digitally.",
  );
  lines.push("");
  lines.push(
    "This is a locally-run investigation draft of the innbit marketing website. Routes use combined country+language locales (de-at, de-de, en-at, en-de); links below use \"en-at\" as one representative locale - replace that segment with any of the other three for the same content in a different language/country.",
  );

  for (const section of sections) {
    lines.push("");
    lines.push(`## ${section.title}`);
    for (const link of section.links) {
      lines.push(`- [${link.title}](${url(link.pathname)}): ${link.description}`);
    }
  }

  lines.push("");
  lines.push("## Optional");
  lines.push(`- [Sitemap](${SITE_URL}/sitemap.xml): Machine-readable list of every generated page across all four locales.`);
  lines.push("");

  return lines.join("\n");
}

function main() {
  mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, render(), "utf-8");
  console.log(`Generated ${path.relative(process.cwd(), OUTPUT_PATH)}`);
}

main();
