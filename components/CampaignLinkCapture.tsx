"use client";

import { useEffect } from "react";
import { useConsent } from "@/lib/consent";
import { pushCampaignLinkCapture, readCampaignLinkParams } from "@/lib/campaignTracking";

/**
 * Mounted once per layout (`app/[locale]/layout.tsx` and
 * `app/campaigns/layout.tsx`) to demonstrate capturing which campaign link
 * a visitor arrived from - see `lib/campaignTracking.ts`. Renders nothing;
 * only reads the URL and pushes to `window.dataLayer` once the visitor has
 * granted consent, re-running if consent changes from undecided to
 * granted while the UTM params are still present in the URL.
 */
export function CampaignLinkCapture() {
  const consent = useConsent();

  useEffect(() => {
    if (consent !== "granted") return;
    const params = readCampaignLinkParams(
      new URLSearchParams(window.location.search),
    );
    if (params) pushCampaignLinkCapture(params);
  }, [consent]);

  return null;
}
