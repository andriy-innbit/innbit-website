import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./lib/i18n/request.ts");

const nextConfig: NextConfig = {
  // Static export: the build output is plain HTML/CSS/JS with no Node.js
  // server required, so it can be uploaded as-is to a static host.
  output: "export",
  // Static hosts typically serve "/en/index.html" for the "/en/" path, not
  // "/en" without a trailing slash - so every route needs a trailing slash.
  trailingSlash: true,
  images: {
    // next/image's optimization API needs a server, which static export
    // does not provide.
    unoptimized: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    // The root layout lives under the `[locale]` dynamic segment (no
    // app/layout.tsx), so a dedicated file is needed to render a single,
    // consistent 404 page for unmatched routes.
    globalNotFound: true,
  },
};

export default withNextIntl(nextConfig);
