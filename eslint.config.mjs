import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const config = [
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    ignores: [
      ".staff-invites/**",
      "backups/**",
      ".git-sha1-backup/**",
      ".git-sha256-stage/**",
      ".next/**",
      ".next-validation/**",
      ".open-next/**",
      ".wrangler/**",
      "coverage/**",
      "next-env.d.ts",
      "playwright-report/**",
      "test-results/**",
    ],
  },
];
export default config;
