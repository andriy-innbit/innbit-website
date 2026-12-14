import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // infra/functions/* are standalone CommonJS Node.js Cloud Functions
    // with their own package.json, not part of the Next.js app - they're
    // not covered by this ESLint config's TypeScript/React rules.
    "infra/functions/**",
  ]),
]);

export default eslintConfig;
