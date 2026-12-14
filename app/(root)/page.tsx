import { redirect } from "next/navigation";
import { routing } from "@/lib/i18n/routing";

// Visiting "/" directly has no matching page under `[locale]` (that segment
// requires an explicit "en"/"de" prefix) and static export ships no proxy/
// middleware to rewrite it - so this dedicated root route sends visitors
// straight to the default locale instead of a 404.
export default function RootPage() {
  redirect(`/${routing.defaultLocale}`);
}
