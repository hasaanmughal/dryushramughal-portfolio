import type { NextConfig } from "next";

const config: NextConfig = {
  distDir:
    process.env.APP_BUILD_DIR === ".next-validation"
      ? ".next-validation"
      : ".next",
  agentRules: false,
  experimental: { agentUpgrade: false },
  poweredByHeader: false,
  images: { unoptimized: true },
};
export default config;
