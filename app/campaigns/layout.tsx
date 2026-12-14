import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  GoogleTagManagerNoScript,
  GoogleTagManagerScript,
} from "@/components/GoogleTagManager";
import { ConsentBanner } from "@/components/ConsentBanner";
import { CampaignLinkCapture } from "@/components/CampaignLinkCapture";
import "../globals.css";

// A third "root layout" (see `app/(root)/layout.tsx` for the first
// non-`[locale]` example of this pattern). Campaign pages live at a plain
// "/campaigns/<slug>" URL outside the `[locale]` segment, so this layout
// owns its own <html>/<body> - it intentionally does NOT render the main
// site's `Header`/`Footer`, just the innbit logo linking back home so
// visitors who land here directly still get brand recognition and a way
// back to the main site.
export default function CampaignsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-foreground antialiased">
        <GoogleTagManagerScript />
        <GoogleTagManagerNoScript />
        <CampaignLinkCapture />
        <div className="border-b border-brand-border bg-white px-4 py-4 sm:px-8">
          <Link href="/" className="inline-flex items-center">
            <Image
              src="/images/brand/innbit-logo-main.png"
              alt="innbit"
              width={600}
              height={122}
              priority
              className="h-7 w-auto sm:h-8"
            />
          </Link>
        </div>
        {children}
        <ConsentBanner />
      </body>
    </html>
  );
}
