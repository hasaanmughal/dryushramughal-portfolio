import { ContentFailure } from "./model";
export const MEDIA_BUCKET = "professional-assets";
export const MAX_MEDIA_BYTES = 5 * 1024 * 1024;
export const mediaNamePattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/;
export function imageKind(bytes: Uint8Array, claimedMime: string) {
  if (bytes.length === 0 || bytes.length > MAX_MEDIA_BYTES)
    throw new ContentFailure(
      "VALIDATION_ERROR",
      400,
      "Choose an image no larger than 5 MiB.",
    );
  let detected: { mime: string; extension: string } | undefined;
  if (
    bytes.length >= 24 &&
    [137, 80, 78, 71, 13, 10, 26, 10].every(
      (value, index) => bytes[index] === value,
    ) &&
    String.fromCharCode(...bytes.slice(12, 16)) === "IHDR"
  )
    detected = { mime: "image/png", extension: "png" };
  else if (
    bytes.length >= 4 &&
    bytes[0] === 255 &&
    bytes[1] === 216 &&
    bytes[2] === 255 &&
    bytes.at(-2) === 255 &&
    bytes.at(-1) === 217
  )
    detected = { mime: "image/jpeg", extension: "jpg" };
  else if (
    bytes.length >= 20 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP" &&
    ["VP8 ", "VP8L", "VP8X"].includes(
      String.fromCharCode(...bytes.slice(12, 16)),
    )
  )
    detected = { mime: "image/webp", extension: "webp" };
  if (!detected || detected.mime !== claimedMime)
    throw new ContentFailure(
      "VALIDATION_ERROR",
      400,
      "Use a JPEG, PNG or WebP image with a matching file type. SVG and documents are not allowed.",
    );
  return detected;
}
