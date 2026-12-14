"use client";

import { useState, type FormEvent } from "react";

/**
 * Configurable endpoint for the Brevo-forwarding Cloud Function (see
 * `infra/functions/brevo-forward/`). Not set in this sandbox - no real
 * function has been deployed - so the form always falls into the
 * "endpoint not configured" branch below rather than attempting a network
 * call that would only ever fail with a confusing generic error.
 */
const BREVO_FORWARD_URL = process.env.NEXT_PUBLIC_BREVO_FORWARD_URL;

/** Matches the `BrevoForwardRequest` contract documented in `infra/functions/brevo-forward/README.md`. */
interface BrevoForwardRequest {
  email: string;
  name?: string;
  listId: number;
  source: "webinar" | "contact" | "newsletter";
  campaignSlug?: string;
}

/**
 * A placeholder Brevo list ID for the webinar signup list - there is no
 * real Brevo account wired up in this sandbox, so this is just documented
 * as the value a real deployment would replace.
 */
const WEBINAR_LIST_ID = 1;

// Simple, pragmatic client-side email check - not a full RFC 5322
// validator, just enough to reject empty/obviously malformed input before
// a network call. The Cloud Function re-validates server-side too (never
// trust the client).
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type SubmitState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "success" }
  | { status: "error"; message: string }
  | { status: "not-configured" };

interface WebinarFormProps {
  source: "webinar";
  campaignSlug: string;
}

export function WebinarForm({ source, campaignSlug }: WebinarFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [state, setState] = useState<SubmitState>({ status: "idle" });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEmailError(undefined);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      setEmailError("Please enter a valid email address.");
      return;
    }

    // Distinct from "the Brevo API call failed" (see the `error` branch
    // below): this is a local/dev configuration gap, not a runtime
    // failure of the deployed function, so it gets its own message.
    if (!BREVO_FORWARD_URL) {
      setState({ status: "not-configured" });
      return;
    }

    const body: BrevoForwardRequest = {
      email: trimmedEmail,
      name: name.trim() || undefined,
      listId: WEBINAR_LIST_ID,
      source,
      campaignSlug,
    };

    setState({ status: "submitting" });
    try {
      const response = await fetch(BREVO_FORWARD_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        setState({
          status: "error",
          message:
            "Sorry, we couldn't save your registration. Please try again in a moment.",
        });
        return;
      }

      setState({ status: "success" });
    } catch {
      setState({
        status: "error",
        message:
          "Sorry, we couldn't reach the registration service. Please check your connection and try again.",
      });
    }
  };

  if (state.status === "success") {
    return (
      <p className="mt-6 text-sm font-semibold text-brand-primary">
        You&apos;re registered! Check your inbox for the calendar invite and
        join link.
      </p>
    );
  }

  const isSubmitting = state.status === "submitting";

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-3 text-left">
      <div>
        <label htmlFor="webinar-name" className="sr-only">
          Name
        </label>
        <input
          id="webinar-name"
          type="text"
          autoComplete="name"
          placeholder="Name (optional)"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="w-full rounded-md border border-brand-border px-3 py-2 text-sm text-brand-text focus:border-brand-primary focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="webinar-email" className="sr-only">
          Email
        </label>
        <input
          id="webinar-email"
          type="email"
          autoComplete="email"
          required
          placeholder="Work email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={emailError ? true : undefined}
          aria-describedby={emailError ? "webinar-email-error" : undefined}
          className="w-full rounded-md border border-brand-border px-3 py-2 text-sm text-brand-text focus:border-brand-primary focus:outline-none"
        />
        {emailError && (
          <p id="webinar-email-error" className="mt-1 text-xs text-red-600">
            {emailError}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-1 w-full rounded-md bg-brand-primary px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Registering..." : "Register for the webinar"}
      </button>

      {state.status === "error" && (
        <p className="text-xs text-red-600">{state.message}</p>
      )}

      {state.status === "not-configured" && (
        <p className="text-xs text-brand-text/70">
          Registration endpoint not configured yet in this draft (set
          <code className="mx-1 rounded bg-brand-surface px-1 py-0.5">
            NEXT_PUBLIC_BREVO_FORWARD_URL
          </code>
          once the Cloud Function in
          <code className="mx-1 rounded bg-brand-surface px-1 py-0.5">
            infra/functions/brevo-forward
          </code>
          is deployed). This form is otherwise fully functional.
        </p>
      )}
    </form>
  );
}
