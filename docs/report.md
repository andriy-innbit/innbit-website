# innbit.io Website Draft — Project Report

## 1. What this is

This is a locally-runnable draft of a new [innbit.io](https://www.innbit.io/) website: a statically-exported **React (Next.js)** site, deployable to **Google Cloud (GCP)** via an **OpenTofu** infrastructure module — following the same conventions as the `disposal` project. innbit.io is **our own product**, so this draft goes further than a like-for-like rebuild: it proposes and partially builds a better UX, country-specific content, an independent marketing landing page, and working examples of the marketing tooling (analytics/consent, forms→Brevo), with a documented build-vs-buy recommendation for surveys.

**No production deployment or domain/DNS change happened.** The site runs locally; the infrastructure module is written and validated (`tofu fmt`/`validate`) but not applied against a live project (no GCP credentials in this sandbox).

---

## 2. Scope delivered vs. the plan

The work followed a 6-step delivery plan. All 6 steps are complete:

| # | Step | Result |
|---|------|--------|
| 1 | Scaffold, real brand assets, mobile-first hero (2 directions, 1 kept) | ✅ Done |
| 2 | Combined country+language routing, AT/DE disposal content | ✅ Done |
| 3 | Core landing content (value props, disposal, countries, pricing) + SEO | ✅ Done |
| 4 | Independent campaign/webinar landing page | ✅ Done |
| 5 | Consent-gated analytics + Brevo-connected webinar form + Cloud Function | ✅ Done |
| 6 | Audits + this report | ✅ Done |

---

## 3. Architecture

### 3.1 Why this stack

- **Next.js (App Router) with static export (`output: 'export'`)**: every route ships pre-rendered HTML (good for SEO and LLM/agent crawlers), the build output is plain static files, no Node.js server to run or patch in production.
- **Combined country+language locales** (`de-at`, `de-de`, `en-at`, `en-de`) via `next-intl`'s existing path-based locale primitive, instead of a custom routing layer or a country-only cookie switch: one URL segment encodes both axes, stays fully crawlable/indexable per country (closing the live site's biggest content gap, see §7), and adding France or a 5th combination later is purely a content-file + locale-list change.
- **GCS + global HTTPS Load Balancer + Cloud CDN**, `europe-west1` only, same as the `disposal` project's conventions, now extended with a 2nd-gen **Cloud Function** for the Brevo-forwarding form endpoint.

### 3.2 System architecture

```mermaid
graph LR
  Dev["next build (static export)"] --> SiteFiles["Static HTML/CSS/JS per de-at/de-de/en-at/en-de"]
  SiteFiles --> SiteBucket["GCS: site bucket"]
  SiteBucket --> CDN["Cloud CDN + Global HTTPS LB, europe-west1"]
  CDN --> Users["Browsers / search crawlers / LLM agents"]
  LanguageSwitcher["LanguageSwitcher (language select; country auto-detected)"] --> SiteFiles
  WebinarForm["WebinarForm (campaign page)"] --> CloudFn["Cloud Function: brevo-forward"]
  CloudFn -->|"BREVO_API_KEY set"| Brevo["Brevo contacts API"]
  CloudFn -->|"no key: stub mode"| StubLog["200 stub response, logged"]
  ConsentBanner["ConsentBanner (innbit_consent cookie)"] --> GTM["GTM container (gated)"]
  GTM --> CampaignCapture["UTM/campaign-link capture -> dataLayer"]
  SiteFiles --> Campaign["/campaigns/[slug] standalone page, no header/nav"]
```

### 3.3 Repository layout

```
innbit-website/
  app/
    (root)/page.tsx                          # redirects "/" -> "/de-at" (default locale)
    [locale]/
      page.tsx                               # Home: hero + value props + app showcase + disposal explainer + pricing
      disposal/page.tsx                       # Country-specific disposal process (AT/DE), "not available yet" fallback
      pricing/page.tsx                        # Dedicated pricing deep link
      imprint|terms|privacy|cookies/page.tsx   # Real legal pages (contact info/socials live in the footer instead)
      layout.tsx                              # Header/Footer, GTM (gated), consent banner, campaign-link capture
    campaigns/
      layout.tsx                              # Separate root layout: logo only, no main header/nav
      [slug]/page.tsx                         # One real example: webinar registration landing page
    sitemap.ts / robots.ts / global-not-found.tsx
  components/   # Header, Footer, LanguageSwitcher, ConsentBanner, GoogleTagManager, WebinarForm,
                 # CampaignLinkCapture, NotAvailableYet, hero/HeroVariantA+B, sections/*
  content/      # countries.ts, campaigns.ts, navigation.ts, types.ts (Localized<T>, per-language)
  lib/          # i18n/ (routing with getLanguage/getCountry helpers), seo.ts, structured-data.ts,
                 # ga.ts, consent.ts, campaignTracking.ts, routes.ts
  messages/     # en.json, de.json (next-intl; routing locales are country+language, messages stay per-language)
  infra/
    live/       # OpenTofu module: GCS + CDN + LB + the new brevo-forward Cloud Function, europe-west1 only
    functions/brevo-forward/   # Node Cloud Function source, stub mode by default
  docs/
    report.md          # this document
    lighthouse/         # draft + live Lighthouse reports (desktop & mobile) and performance traces
    screenshots/        # draft + live desktop/mobile screenshots
```

---

## 4. Tech stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16 (App Router), `output: 'export'` — no server at runtime |
| i18n | `next-intl`, combined country+language path locales (`de-at`, `de-de`, `en-at`, `en-de`) |
| Styling | Tailwind CSS 4, real innbit brand tokens (OKLCH `--color-innbit-primary`/`-accent`, sourced from `innbit-webapp/src/index.css`) |
| Analytics | Google Tag Manager, **gated behind explicit cookie consent**; ships with no real GTM ID (none available in this sandbox) — analytics is off by default until `NEXT_PUBLIC_GTM_ID` is set |
| Forms/CRM | `WebinarForm` → Cloud Function (`infra/functions/brevo-forward`) → Brevo contacts API, server-side API key, stub mode by default |
| Infra-as-code | OpenTofu `~> 1.8.0`, `hashicorp/google ~> 6.0`, `hashicorp/archive ~> 2.0` |
| Hosting target | GCP Cloud Storage + global HTTPS Load Balancer + Cloud CDN + Cloud Function, `europe-west1` only |

---

## 5. Content coverage

- **Home page**: real above-the-fold hero (2 directions prototyped, see §8), 4 value-prop tiles, a disposal/Entsorgungsbestätigungen explainer linking into the country-specific disposal page, a supported-countries-and-languages section driven by `content/countries.ts`, and a pricing section with the live site's real tiers (Lite free / Compact €49 / Standard €69 / Extended €99, all excl. VAT).
- **Disposal page**, built per country: **Austria** — Österreichische Post shipping label + a **Begleitschein**; **Germany** — a **DHL** shipping label, explicitly without a Begleitschein (Germany's own, simpler documentation convention). Both end with innbit issuing an **Entsorgungsbestätigung**. **France** is modelled as an `available: false` content entry, demonstrating that a new country/language is addable without a developer rebuilding any page — only a new `content/countries.ts` entry (and, if it needs a new language, a new routing locale).
- **One independent campaign page** (`/campaigns/webinar-practice-compliance-2026`): a webinar-registration landing page with its own minimal layout (logo only, no header/nav/consent-banner-exempt content), wired to the real `WebinarForm`.
- **5 placeholder legal pages** (contact/imprint/terms/privacy/cookies), explicitly in scope as placeholders per the ticket, but built as real, working, indexed pages rather than dead links.
- Real innbit brand assets used throughout: `Innbit_Logo_Main.png` (header), `Innbit_Logo_Text_White.png` (footer), the real favicon, and the real OKLCH brand colors — no generic placeholders.

---

## 6. Infrastructure (OpenTofu, GCP)

`infra/live` mirrors the `disposal` project's conventions, extended with a Cloud Function:

- 1 Cloud Storage bucket (`*-site-<env>`) for the static export, with public read IAM (no second `docs` bucket needed — this project has no PDF downloads).
- A Cloud CDN backend bucket, URL map, Google-managed SSL cert, HTTPS/HTTP proxies + forwarding rules.
- **New**: a dedicated function-source bucket + `archive_file` zip of `infra/functions/brevo-forward/`, deployed as a `google_cloudfunctions2_function` (`nodejs20`, entry point `brevoForward`, `europe-west1`), with public (`allUsers`) invoke permission (same trust model as a public contact-form endpoint) and a `brevo_api_key` variable (sensitive, default `""` → the function runs in **stub mode** until a real key is supplied).
- `variables.tf` still locks `region` to `europe-west1` via a validation block; `env/dev.tfvars` is the only environment.

**Validated**: `tofu init -backend=false`, `tofu fmt -check -recursive`, `tofu validate` all pass. Not applied — no real GCP credentials in this sandbox.

---

## 7. Comparison: draft vs. today's WordPress site

### 7.1 Speed: Lighthouse scores

| Category | Draft (desktop) | Draft (mobile) | innbit.io (desktop) | innbit.io (mobile) |
|---|---|---|---|---|
| Accessibility | **100** | **100** | 77 | 82 |
| Best Practices | **100** | **100** | 77 | 69 |
| SEO | **100** | **100** | 85 | 100 |
| Agentic Browsing (AI-agent readiness) | **100** | **100** | 33 | 29 |

Raw reports: `docs/lighthouse/{draft,draft-mobile,live,live-mobile}/report.html`.

**Live site's main failures**: an FAQ accordion with invalid ARIA child roles (`role=tablist` missing required `role=tabpanel` children), five low-contrast text nodes, skipped heading levels, a missing image `alt`, three unnamed social-icon links, malformed lists, third-party cookies, and an invalid `llms.txt` (see §7.3) — the same structural issues depress both the Accessibility score and the Agentic Browsing score, since a malformed accessibility tree is equally hard for a screen reader and an LLM agent to parse.

**Draft**: 0 failed audits on both desktop and mobile after a round of fixes made during this investigation (two real `color-contrast` issues on heading text and footer links, and a footer-logo sizing bug caused by a missing flex `align-items` — all now fixed and re-verified at ≥4.5:1 contrast).

### 7.2 Core Web Vitals / SEO-LLM checklist

| Metric | Draft | innbit.io (live) |
|---|---|---|
| LCP (Largest Contentful Paint) | **82 ms** (text element, no network fetch) | 328 ms (hero image fetch, already CDN-cached) |
| TTFB | 2 ms | ~244 ms (time to the LCP image request being sent) |
| CLS (desktop / mobile) | **0.000 / 0.000** | 0.001 / 0.115 |
| `llms.txt` | ✅ generated, llmstxt.org format, valid | ❌ returns a redirect/404 — no valid file |
| `robots.txt` | ✅ custom, allows all + explicit `Disallow: /campaigns` | Default Yoast block, points at `sitemap_index.xml` |
| Canonical + hreflang per locale | ✅ every route, all 4 country/language combinations | Language-only hreflang (en/de/fr/it), **no country axis at all** |

The live site is already behind a CDN with a small, optimized hero image, so it's reasonably fast on its own — but the draft is still meaningfully faster and has zero layout shift on both devices, versus a real, measurable 0.115 CLS on the live site's mobile page.

### 7.3 Content: what today's site says vs. what's missing

- The live site's own `/disposal/` page (checked directly) is **generic**: "All disposal certificates of your dental practice in one place" — no Austria/Germany-specific process, no mention of Österreichische Post, DHL, or a Begleitschein. This is exactly the gap point 3 of the ticket asks to close, and it's the one piece of content that differs most concretely between countries today without being reflected on the site at all.
- The live site supports **4 languages** (en/de/fr/it) via WPML, but **0 countries** as a distinct content axis — language and country are conflated (e.g. the German-language page is assumed to also be the Austria/Germany page).
- The live site has separate marketing pages already (`/de/webinar/`, `/de/angebot-praxis/`, `/partner/`, etc.) — confirming Marketing already needs and uses standalone landing pages today, which the draft's `/campaigns/[slug]` pattern replicates in the new stack.
- Pricing (Lite/Compact/Standard/Extended, €49/€69/€99) is present on the live site and was carried over verbatim into the draft.
- Not reproduced in the draft (deliberately out of scope per the ticket): the FAQ/support page, newsletter subscribe/unsubscribe flow, the partner program pages, and full Team/Imprint/Terms/Data Protection content (kept as placeholders).

### 7.4 Editing: how Marketing works today vs. in the new setup

| | Today (WordPress + Elementor + WPML) | New setup (Next.js + content files) |
|---|---|---|
| Change a text | Edit directly in the Elementor page builder, publish — no code/PR needed | Edit a string in `messages/{en,de}.json` or a `content/*.ts` file, open a PR, CI builds and deploys |
| Add a page | Duplicate/build an Elementor page, assign a URL slug | Add a new `app/.../page.tsx` + content entry; needs a developer (no CMS) |
| Add a campaign landing page | Build a new Elementor page outside the main menu (already done today, e.g. `/de/webinar/`) | Add one entry to `content/campaigns.ts`; the `/campaigns/[slug]` route renders it automatically — **closest 1:1 match** to today's workflow |
| Add a language | WPML: duplicate every page per language, translate in the WPML UI | Add a locale to `routing.ts` + a `content/countries.ts` entry/messages — no per-page duplication, but still a code change |
| Add a country | **Not supported today at all** (content doesn't vary by country) | Add one entry to `content/countries.ts` (e.g. the France `available: false` stub already shows the exact shape) |

**Trade-off, stated plainly for the PO**: today's workflow lets Marketing self-serve small text/page changes with no developer involvement; the draft's workflow requires a PR for every change (faster content *correctness* via code review and typed content, but slower for small, frequent edits) unless a lightweight Git-based CMS (e.g. Decap/TinaCMS) is added on top of the same `content/*.ts` files — flagged as an open point in §9.

### 7.5 Cost and effort: hosting, plugins, maintenance

| | Today (WordPress) | New setup (`infra/live`) |
|---|---|---|
| Hosting | Managed WordPress hosting (typical range for a marketing site with this traffic: **$20-60/month**, provider-dependent) | GCS + global HTTPS LB + Cloud CDN + 1 Cloud Function, `europe-west1`: **roughly $25-45/month**, dominated by the Load Balancer's fixed cost (~$18-20) plus a few dollars of CDN egress and near-zero Cloud Function invocation cost at low volume |
| Plugins/licensing | Elementor Pro, WPML, Yoast SEO, possibly a forms plugin — ongoing license fees not itemized here (not visible from outside the WP admin) | No plugin licenses; `next-intl`/Tailwind/Fuse.js are open-source, zero licensing cost |
| Maintenance | WordPress core + plugin updates, security patching, backups — routine CMS upkeep | No CMS to patch; content changes are code changes (PR + build + deploy); infra upkeep follows the same OpenTofu/GitHub Actions pattern as `disposal` |
| Editing effort for a developer-free change | Low (self-serve) | None today — needs the CMS follow-up mentioned in §7.5/§9 to restore self-serve editing |

This is a planning-level estimate for the new setup, not a quote — get an exact number from the GCP Pricing Calculator once real traffic expectations are known.

---

## 8. Country/language proposal (what was built + how it extends)

**Decision**: combined locale segments (`de-at`, `de-de`, `en-at`, `en-de`) rather than separate `/country/language/` segments or a language-only URL with a country cookie — confirmed with you during planning, because it works directly with `next-intl`'s existing locale primitive (no custom routing layer to build/maintain) and keeps every country+language combination independently indexable, closing the live site's biggest SEO/content gap (§7.4).

- **Auto-detection + manual override**: `LanguageSwitcher.tsx` reads `navigator.language(s)` client-side on first visit (a static export has no server/middleware to read the real `Accept-Language` header — documented limitation, a pragmatic approximation) to pick one of the four combined locales, and persists the result in an `innbit_locale` cookie. After design feedback, the **country half is never exposed as a manual choice** — a four-option country+language dropdown read as confusing, so the dropdown only offers "Deutsch"/"English" and silently keeps whichever country was auto-detected (or previously chosen); visitors whose browser doesn't report Austria or Germany default to `en-at`. A visitor can always override the language via the dropdown, and that choice always wins over auto-detection on return visits.
- **Adding a country or language later** requires **no page rebuild**: add a `content/countries.ts` entry (see the France `available: false` stub, which already renders a clear "not available yet" state end-to-end) and, if a new language is needed, one new entry in `routing.ts`'s locale list plus the matching `messages/*.json` file.
- **Open point**: true server-side `Accept-Language` negotiation would need a non-static deployment (e.g. a small edge function) if auto-detection accuracy becomes a priority — out of scope for this draft.

---

## 9. Marketing tools: investigation + working examples

| Tool | Build or buy? | Cost | What was built |
|---|---|---|---|
| **Analytics / campaign tracking** | **Build** (reuse GTM, the team's existing convention) | $0 (GTM itself is free; GA4 property cost is whatever's already in place) | `ConsentBanner.tsx` + `lib/consent.ts` (single source of truth, `innbit_consent` cookie) gate `GoogleTagManagerScript`; `CampaignLinkCapture` reads `utm_source`/`utm_medium`/`utm_campaign`/`ref` and pushes a `campaign_link_capture` event to `dataLayer` **only after consent** — ships with no real GTM ID (none available in this sandbox), so analytics is off by default until `NEXT_PUBLIC_GTM_ID` is set |
| **Forms (webinar/contact/newsletter) → Brevo** | **Build** (small serverless proxy) | Near-zero at low volume (Cloud Function invocation cost); safer than embedding Brevo's own widget or adding a 3rd-party form vendor, since the API key never reaches the browser | `WebinarForm.tsx` → `infra/functions/brevo-forward` (Node, 2nd-gen Cloud Function): validates email client- and server-side, forwards to `POST https://api.brevo.com/v3/contacts` when a real `BREVO_API_KEY` is configured, and runs a clearly-marked **stub mode** (verified locally, returns `200 {"ok":true,"stub":true,...}`) when it isn't — so the whole flow demos end-to-end without a real key |
| **Surveys** | **Buy/build**| A lightweight embeddable survey tool (e.g. Typeform/Tally-style) is realistically **$0-30/month** at low volume, versus multiple developer-days to build and maintain a custom survey engine, form renderer, and results dashboard — not a good use of build effort for a capability only occasionally needed by Marketing | Not built (investigated only, per the ticket's own instruction) |

---

## 10. Open points for the PO/Marketing session

1. **Self-serve editing** — the new setup requires a PR for every content change (§7.5); if Marketing needs to self-serve small text/page edits without a developer, a lightweight Git-based CMS (Decap/TinaCMS) on top of the same `content/*.ts`/`messages/*.json` files is the natural follow-up, not a full headless CMS rebuild.
2. **Remaining content** — Team, the FAQ/support page, and the newsletter subscribe/unsubscribe flow are not migrated (explicitly out of scope). Imprint and Terms now carry the live site's actual published content verbatim (Terms still reflects innbit's original hardware-delivery business and is flagged for a SaaS-specific legal rewrite); Data Protection has no real content on the live site to copy (title only, confirmed by inspecting both the English and German versions), so it documents the GDPR-relevant facts already established elsewhere on the site instead; Cookies is a new page the live site doesn't have at all, paired with a "Manage cookie settings" control that reopens the consent banner.
3. **Domain / DNS** — not started (out of scope); needs the registrar identified, MX/email records preserved independently of the website cutover, and a staged rollout once the Load Balancer is provisioned.
4. **Who maintains it** — no CMS means content changes are code changes; infra upkeep follows the same OpenTofu/GitHub Actions pattern as `disposal` once a `deploy.yml` is added.
5. **Brevo key** — the Cloud Function is written and tested in stub mode only; a real `BREVO_API_KEY` and list ID need to be sourced from whoever manages the Brevo account before the form can register a real contact.
6. **GTM container** — no real innbit GTM/GA4 ID was available in this sandbox (ships off by default); confirm the real container ID and consent-mode configuration with whoever has GTM/GA account access before this goes further.
7. **Auto-detection accuracy** — client-side `navigator.language` detection is a pragmatic static-export approximation; a production rollout might want real `Accept-Language` server-side negotiation instead.

---
