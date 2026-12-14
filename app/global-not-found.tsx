import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "404 - Page Not Found",
  description: "The page you are looking for does not exist.",
};

// The root layout lives under the `[locale]` segment, so there is no single
// layout to compose a generic 404 from - this file renders its own, locale
// agnostic document for any URL that doesn't match a route at all.
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-4 text-center text-foreground">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-primary">
          404
        </p>
        <h1 className="text-3xl font-bold">
          Page not found / Seite nicht gefunden
        </h1>
        <p className="max-w-md text-brand-text">
          The page you are looking for does not exist. / Die gesuchte Seite
          existiert nicht.
        </p>
        <Link
          href="/en/"
          className="mt-2 rounded-md bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-dark"
        >
          Back to home / Zur Startseite
        </Link>
      </body>
    </html>
  );
}
