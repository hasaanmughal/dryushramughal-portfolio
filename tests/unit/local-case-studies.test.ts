import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { readFile } from "node:fs/promises";
import { loadLocalCaseStudies } from "../../src/features/content/local-case-studies";

vi.mock("node:fs/promises", () => ({ readFile: vi.fn() }));
const headers = () =>
  new Headers({ host: "127.0.0.1:4312", "sec-fetch-site": "same-origin" });
beforeEach(() => {
  vi.stubEnv("NODE_ENV", "development");
  vi.stubEnv(
    "LOCAL_CASE_STUDY_DRAFTS",
    process.platform === "win32" ? "C:\\synthetic-drafts" : "/synthetic-drafts",
  );
  vi.mocked(readFile).mockReset();
  vi.mocked(readFile).mockResolvedValue(
    JSON.stringify([
      {
        slug: "synthetic-case",
        title: "Synthetic case",
        images: ["synthetic.jpeg"],
      },
    ]),
  );
});
afterEach(() => vi.unstubAllEnvs());

it("never reads clinical drafts in production", async () => {
  vi.stubEnv("NODE_ENV", "production");
  expect(await loadLocalCaseStudies(headers())).toBeNull();
  expect(readFile).not.toHaveBeenCalled();
});
it("rejects non-loopback hosts and cross-site requests before reading files", async () => {
  const remote = headers();
  remote.set("host", "example.com");
  expect(await loadLocalCaseStudies(remote)).toBeNull();
  const crossSite = headers();
  crossSite.set("sec-fetch-site", "cross-site");
  expect(await loadLocalCaseStudies(crossSite)).toBeNull();
  expect(readFile).not.toHaveBeenCalled();
});
it("requires explicit absolute-directory opt-in", async () => {
  vi.stubEnv("LOCAL_CASE_STUDY_DRAFTS", "relative-directory");
  expect(await loadLocalCaseStudies(headers())).toBeNull();
  expect(readFile).not.toHaveBeenCalled();
});
it("loads image-only synthetic drafts without inventing descriptions", async () => {
  const collection = await loadLocalCaseStudies(headers());
  expect(collection?.drafts).toHaveLength(1);
  expect(collection?.drafts[0].description).toBeUndefined();
});
it("rejects image paths that escape their case directory", async () => {
  vi.mocked(readFile).mockResolvedValue(
    JSON.stringify([
      {
        slug: "synthetic-case",
        title: "Synthetic case",
        images: ["../private.jpeg"],
      },
    ]),
  );
  expect(await loadLocalCaseStudies(headers())).toBeNull();
});
