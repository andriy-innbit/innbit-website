/**
 * Manual, dependency-free smoke test for `index.js`'s exported HTTP
 * handler - invokes it directly with mock `req`/`res` objects (no need to
 * run the functions-framework server for this). Run with `npm test` (see
 * `package.json`) or `node test/local-invoke.js`. Exercises STUB mode
 * (no `BREVO_API_KEY` set) for both a valid payload and an invalid email.
 */
const { brevoForward } = require("../index.js");

function mockRes() {
  const res = {
    statusCode: undefined,
    headers: {},
    body: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    set(key, value) {
      this.headers[key] = value;
      return this;
    },
    send(body) {
      this.body = body;
      return this;
    },
  };
  return res;
}

async function run() {
  const handler = brevoForward;

  // 1. Valid payload -> expect 200 + { ok: true, stub: true, ... }
  const validReq = {
    method: "POST",
    get: (header) => (header.toLowerCase() === "content-type" ? "application/json" : undefined),
    body: {
      email: "jane.doe@example.com",
      name: "Jane Doe",
      listId: 1,
      source: "webinar",
      campaignSlug: "webinar-practice-compliance-2026",
    },
  };
  const validRes = mockRes();
  await handler(validReq, validRes);
  console.log("Valid payload ->", validRes.statusCode, validRes.body);
  if (validRes.statusCode !== 200) throw new Error("Expected 200 for a valid payload.");
  const parsed = JSON.parse(validRes.body);
  if (!parsed.ok || !parsed.stub) throw new Error("Expected { ok: true, stub: true } in stub mode.");

  // 2. Missing/invalid email -> expect 4xx
  const invalidReq = {
    method: "POST",
    get: (header) => (header.toLowerCase() === "content-type" ? "application/json" : undefined),
    body: { email: "not-an-email", listId: 1, source: "webinar" },
  };
  const invalidRes = mockRes();
  await handler(invalidReq, invalidRes);
  console.log("Invalid email ->", invalidRes.statusCode, invalidRes.body);
  if (invalidRes.statusCode < 400 || invalidRes.statusCode >= 500) {
    throw new Error("Expected a 4xx status for an invalid email.");
  }

  console.log("\nAll local smoke tests passed.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
