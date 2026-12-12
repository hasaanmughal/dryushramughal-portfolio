import { AuthFailure } from "../../features/auth/model";

export function privateHeaders(headers: Headers) {
  headers.set("Cache-Control", "private, no-store, max-age=0");
  headers.set("Pragma", "no-cache");
  headers.set("Expires", "0");
  headers.set("Referrer-Policy", "no-referrer");
  headers.set("X-Robots-Tag", "noindex, nofollow");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
}

export function assertSameOrigin(request: Request, siteUrl: string) {
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  if (
    origin !== new URL(siteUrl).origin ||
    (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none")
  ) {
    throw new AuthFailure(
      "FORBIDDEN",
      403,
      "The request origin is not allowed.",
    );
  }
}

/** Read at most 8 KiB regardless of Content-Length; auth bodies must be JSON. */
export async function readJsonBody(
  request: Request,
  maxBytes = 8192,
): Promise<unknown> {
  if (
    request.headers.get("content-type")?.split(";")[0].trim() !==
    "application/json"
  ) {
    throw new AuthFailure("VALIDATION_ERROR", 400, "Send a JSON request.");
  }
  const reader = request.body?.getReader();
  if (!reader)
    throw new AuthFailure(
      "VALIDATION_ERROR",
      400,
      "A request body is required.",
    );
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        throw new Error("Oversized body");
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new AuthFailure(
      "VALIDATION_ERROR",
      400,
      "The request body is invalid or too large.",
    );
  } finally {
    reader.releaseLock();
  }
}

export const readAuthJson = (request: Request) => readJsonBody(request, 8192);

export function authError(error: unknown) {
  const failure =
    error instanceof AuthFailure
      ? error
      : new AuthFailure(
          "SERVICE_UNAVAILABLE",
          503,
          "Staff access is temporarily unavailable.",
        );
  const response = Response.json(
    { error: { code: failure.code, message: failure.message } },
    { status: failure.status },
  );
  privateHeaders(response.headers);
  if (failure.status === 429) response.headers.set("Retry-After", "60");
  return response;
}
