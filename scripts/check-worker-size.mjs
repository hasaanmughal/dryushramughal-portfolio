import { spawnSync } from "node:child_process";

const result = spawnSync(
  process.execPath,
  [
    "node_modules/wrangler/bin/wrangler.js",
    "deploy",
    "--dry-run",
    "--outdir",
    ".open-next/dry-run",
  ],
  {
    encoding: "utf8",
    env: { ...process.env, WRANGLER_SEND_METRICS: "false" },
  },
);
const output = `${result.stdout ?? ""}\n${result.stderr ?? ""}`;
process.stdout.write(output);
if (result.error || result.status !== 0) process.exit(1);
const match = output.match(/gzip:\s*([\d.]+)\s*KiB/i);
if (!match)
  throw new Error(
    "Could not verify compressed Worker size; refusing to pass the budget check.",
  );
if (Number(match[1]) > 3072)
  throw new Error("Worker exceeds conservative 3 MiB free-tier budget.");
console.log(
  "Compressed Worker fits the conservative 3 MiB budget. No deployment performed.",
);
