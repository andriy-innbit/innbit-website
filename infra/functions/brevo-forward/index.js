/**
 * BrevoForwardRequest - the JSON contract the static site's
 * `components/WebinarForm.tsx` (and any future contact/newsletter forms)
 * POSTs to this function:
 *
 *   {
 *     email: string;                               // required
 *     name?: string;                               // optional
 *     listId: number;                               // Brevo list to add the contact to
 *     source: "webinar" | "contact" | "newsletter"; // which form this came from
 *     campaignSlug?: string;                        // e.g. "webinar-practice-compliance-2026"
 *   }
 *
 * Response (success): `{ ok: true, stub?: true, received: BrevoForwardRequest }`
 * Response (error):    `{ ok: false, error: string }` with a 4xx/5xx status.
 *
 * Stub mode: if `BREVO_API_KEY` is not set in the function's environment,
 * the request is validated and logged but never actually sent to Brevo -
 * this lets the whole flow (form -> function -> "it worked") be exercised
 * end-to-end in this sandbox, which has no real Brevo account/key. The
 * response includes `stub: true` so callers/tests can tell the two modes
 * apart. Once a real `BREVO_API_KEY` is supplied (see
 * `infra/live/variables.tf`'s `brevo_api_key` variable), the function
 * switches to actually calling Brevo - this path is written to the best of
 * our knowledge of Brevo's API shape but is NOT exercised in this sandbox.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_SOURCES = new Set(["webinar", "contact", "newsletter"]);

// Permissive for this draft - tighten to the site's real origin(s) once
// one is assigned (see infra/live README's "known limitations").
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function sendJson(res, status, body) {
  res.status(status).set("Content-Type", "application/json").send(JSON.stringify(body));
}

/**
 * Calls Brevo's "create contact" endpoint
 * (https://developers.brevo.com/reference/createcontact). The API key is
 * sent via the `api-key` header (never in the body/query string), and the
 * body shape below matches Brevo's documented contract: `email`, an
 * `attributes` object for custom contact fields, and `listIds` to assign
 * the contact to one or more lists on creation.
 */
async function forwardToBrevo(apiKey, payload) {
  const response = await fetch("https://api.brevo.com/v3/contacts", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      email: payload.email,
      attributes: {
        FIRSTNAME: payload.name,
        SOURCE: payload.source,
        CAMPAIGN_SLUG: payload.campaignSlug,
      },
      listIds: [payload.listId],
      updateEnabled: true,
    }),
  });

  const text = await response.text();
  let json;
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { raw: text };
  }

  return { ok: response.ok, status: response.status, body: json };
}

/**
 * HTTP handler, exported in the plain CommonJS shape Cloud Functions (2nd
 * gen, Node.js) expects - `functions-framework --target=brevoForward`
 * (see package.json's `start` script, and this folder's README.md) looks
 * up this export by name, and GCP itself does the same via `entry_point`
 * in `infra/live/main.tf`.
 */
exports.brevoForward = async (req, res) => {
  Object.entries(CORS_HEADERS).forEach(([key, value]) => res.set(key, value));

  // Preflight requests from the browser's fetch() call.
  if (req.method === "OPTIONS") {
    res.status(204).send("");
    return;
  }

  if (req.method !== "POST") {
    sendJson(res, 405, { ok: false, error: "Only POST is supported." });
    return;
  }

  const contentType = req.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    sendJson(res, 415, { ok: false, error: "Content-Type must be application/json." });
    return;
  }

  const body = req.body || {};
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const name = typeof body.name === "string" ? body.name.trim() : undefined;
  const listId = body.listId;
  const source = body.source;
  const campaignSlug = typeof body.campaignSlug === "string" ? body.campaignSlug : undefined;

  // Defense in depth - the client already validates, but never trust it.
  if (!email || !EMAIL_PATTERN.test(email)) {
    sendJson(res, 400, { ok: false, error: "A valid 'email' is required." });
    return;
  }
  if (typeof listId !== "number" || !Number.isFinite(listId)) {
    sendJson(res, 400, { ok: false, error: "'listId' must be a number." });
    return;
  }
  if (!VALID_SOURCES.has(source)) {
    sendJson(res, 400, {
      ok: false,
      error: `'source' must be one of: ${Array.from(VALID_SOURCES).join(", ")}.`,
    });
    return;
  }

  const received = { email, name, listId, source, campaignSlug };
  const apiKey = process.env.BREVO_API_KEY;

  if (!apiKey) {
    // Stub mode - see module doc comment above.
    console.log("[brevoForward] STUB MODE (no BREVO_API_KEY set) - would forward:", received);
    sendJson(res, 200, { ok: true, stub: true, received });
    return;
  }

  try {
    const result = await forwardToBrevo(apiKey, received);
    if (!result.ok) {
      console.error("[brevoForward] Brevo API call failed:", result.status, result.body);
      sendJson(res, 502, { ok: false, error: "Brevo API call failed.", details: result.body });
      return;
    }
    sendJson(res, 200, { ok: true, received });
  } catch (err) {
    console.error("[brevoForward] Unexpected error calling Brevo:", err);
    sendJson(res, 500, { ok: false, error: "Unexpected error forwarding to Brevo." });
  }
};
