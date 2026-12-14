/**
 * The "which campaign link did a visitor come from" example from the
 * ticket: reads `utm_source`/`utm_medium`/`utm_campaign` (plus a generic
 * `?ref=`) from the current URL and pushes an event onto
 * `window.dataLayer`, the same array a loaded GTM container reads events
 * from. Pushing to `dataLayer` is a safe no-op even when GTM itself hasn't
 * actually loaded (e.g. `isGtmConfigured` is false, or the visitor hasn't
 * granted consent yet, or their query string has no UTM params): it's just
 * a plain array, so this always works without needing the real container
 * to be present - GTM merely reads from it later if/when it is.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

export interface CampaignLinkParams {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  ref?: string;
}

/** Extracts the known campaign-link query params from a `URLSearchParams`, omitting any that are absent. */
export function readCampaignLinkParams(
  searchParams: URLSearchParams,
): CampaignLinkParams | undefined {
  const params: CampaignLinkParams = {};

  const utmSource = searchParams.get("utm_source");
  const utmMedium = searchParams.get("utm_medium");
  const utmCampaign = searchParams.get("utm_campaign");
  const ref = searchParams.get("ref");

  if (utmSource) params.utm_source = utmSource;
  if (utmMedium) params.utm_medium = utmMedium;
  if (utmCampaign) params.utm_campaign = utmCampaign;
  if (ref) params.ref = ref;

  return Object.keys(params).length > 0 ? params : undefined;
}

/** Pushes a `campaign_link_capture` event onto `window.dataLayer`, creating the array if it doesn't exist yet. */
export function pushCampaignLinkCapture(params: CampaignLinkParams): void {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: "campaign_link_capture", ...params });
}
