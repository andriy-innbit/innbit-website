import type { ReactNode } from "react";
import "../globals.css";

// A second "root layout" (see the Next.js route-groups docs: "Defining
// multiple root layouts"). The `[locale]` segment owns the real site's
// <html>/<body>; this one exists only so the unprefixed "/" has somewhere to
// render its own <html>/<body> before redirecting to the default locale.
export default function RootGroupLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
