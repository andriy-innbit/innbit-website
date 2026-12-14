# infra/functions/brevo-forward

A small, HTTP-triggered Cloud Function (2nd gen, Node.js) that forwards website form submissions (the webinar registration form today, see `components/WebinarForm.tsx`) to [Brevo](https://www.brevo.com/)'s contacts API. Running this server-side is the whole point: the Brevo API key never reaches the browser, unlike a direct client-side call to Brevo would require.

## Contract

**Request** - `POST /` with `Content-Type: application/json` and a body matching `BrevoForwardRequest`:

```ts
interface BrevoForwardRequest {
  email: string; // required, validated both client- and server-side
  name?: string; // optional
  listId: number; // which Brevo list to add the contact to
  source: "webinar" | "contact" | "newsletter"; // which form this came from
  campaignSlug?: string; // e.g. "webinar-practice-compliance-2026"
}
```

**Response** (success): `{ ok: true, stub?: true, received: BrevoForwardRequest }`, status `200`.

**Response** (error): `{ ok: false, error: string }`, status `400` (validation), `405` (wrong method), `415` (wrong content type), `502` (Brevo rejected the request) or `500` (unexpected error).

## Stub vs. real mode

This sandbox has no real Brevo account/API key, so the function ships with an explicit **stub mode**:

- If `BREVO_API_KEY` is **not set** in the function's environment, the request is validated and logged, but never actually sent to Brevo. The response includes `stub: true` so callers can tell the difference, and the whole form -> function -> "it worked" flow can be demoed end-to-end without a real key.
- If `BREVO_API_KEY` **is set**, the function calls Brevo's [create contact](https://developers.brevo.com/reference/createcontact) endpoint (`POST https://api.brevo.com/v3/contacts`, header `api-key: <BREVO_API_KEY>`, body `{ email, attributes: { FIRSTNAME, SOURCE, CAMPAIGN_SLUG }, listIds: [listId], updateEnabled: true }`) and relays success/failure back to the caller. This path is written to the best of our knowledge of Brevo's documented API shape, but is **not exercised** in this sandbox (no real key exists here).

`infra/live/variables.tf` exposes `brevo_api_key` (sensitive, defaults to `""`) so a real deployment stays in stub mode until a real key is supplied via `-var`.

## Running locally

```bash
cd infra/functions/brevo-forward
npm install
npm start   # == npx @google-cloud/functions-framework --target=brevoForward
```

This starts a local HTTP server (default `http://localhost:8080`) serving the function.

### Test with curl

```bash
# Valid payload - stub mode (no BREVO_API_KEY set)
curl -i -X POST http://localhost:8080/ \
  -H "Content-Type: application/json" \
  -d '{"email":"jane.doe@example.com","name":"Jane Doe","listId":1,"source":"webinar","campaignSlug":"webinar-practice-compliance-2026"}'
# -> HTTP/1.1 200 OK
# -> {"ok":true,"stub":true,"received":{...}}

# Invalid email - rejected before ever reaching Brevo
curl -i -X POST http://localhost:8080/ \
  -H "Content-Type: application/json" \
  -d '{"email":"not-an-email","listId":1,"source":"webinar"}'
# -> HTTP/1.1 400 Bad Request
# -> {"ok":false,"error":"A valid 'email' is required."}
```

### Test without a running server

`npm test` (== `node test/local-invoke.js`) calls the exported `brevoForward` handler directly with mock `req`/`res` objects - no server needed - and asserts the same two cases above.

## CORS

Responses include permissive CORS headers (`Access-Control-Allow-Origin: *`) so the static site's browser-side `fetch()` can call this function cross-origin. This is deliberately loose for a draft; tighten it to the site's real origin(s) once one is assigned (same trust model as a public contact-form endpoint - see `infra/live/README.md`'s "known limitations").

## Deployment

Provisioned via OpenTofu as a `google_cloudfunctions2_function` resource in `infra/live/main.tf` (see that module's README for the full deploy flow). After a real deploy, set `NEXT_PUBLIC_BREVO_FORWARD_URL` to the function's HTTPS trigger URL (see `infra/live/outputs.tf`) so `components/WebinarForm.tsx` actually calls it.
