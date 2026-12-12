import "server-only";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { createRequestSession } from "../auth/request-session";
import { requireStaff } from "../auth/model";
import { assertSameOrigin, readJsonBody } from "../../lib/security/auth-http";
import { parseAuthEnvironment } from "../../lib/validation/environment";
import { contentError } from "./handlers";
import { ContentFailure } from "./model";
import {
  imageKind,
  MAX_MEDIA_BYTES,
  MEDIA_BUCKET,
  mediaNamePattern,
} from "./media-model";

async function boundedUpload(request: Request) {
  const reader = request.body?.getReader();
  if (!reader)
    throw new ContentFailure(
      "VALIDATION_ERROR",
      400,
      "Choose a public image to upload.",
    );
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_MEDIA_BYTES + 16384) {
        await reader.cancel();
        throw new ContentFailure(
          "VALIDATION_ERROR",
          400,
          "The image request is too large.",
        );
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return await new Response(bytes, {
      headers: { "Content-Type": request.headers.get("content-type") ?? "" },
    }).formData();
  } catch {
    throw new ContentFailure(
      "VALIDATION_ERROR",
      400,
      "Use a valid image upload form.",
    );
  }
}
export async function mediaHandler(request: NextRequest) {
  let session: ReturnType<typeof createRequestSession> | undefined;
  try {
    session = createRequestSession(request);
    await requireStaff(session.gateway, ["doctor"]);
    if (request.method !== "GET")
      assertSameOrigin(
        request,
        parseAuthEnvironment(process.env).NEXT_PUBLIC_SITE_URL,
      );
    const storage = session.client.storage.from(MEDIA_BUCKET);
    if (request.method === "GET") {
      const page = z.coerce
        .number()
        .int()
        .min(0)
        .max(10000)
        .parse(new URL(request.url).searchParams.get("page") ?? 0);
      const { data, error } = await storage.list("", {
        limit: 51,
        offset: page * 50,
        sortBy: { column: "created_at", order: "desc" },
      });
      if (error)
        throw new ContentFailure(
          "SETUP_REQUIRED",
          503,
          "The image library is unavailable until database and storage setup is complete.",
        );
      const items = (data ?? [])
        .slice(0, 50)
        .filter((item) => mediaNamePattern.test(item.name))
        .map((item) => ({
          name: item.name,
          url: storage.getPublicUrl(item.name).data.publicUrl,
        }));
      return session.finish(
        Response.json({ data: { items, hasMore: (data?.length ?? 0) > 50 } }),
      );
    }
    const version = await session.client.rpc("cms_schema_version");
    if (version.error || version.data !== 1)
      throw new ContentFailure(
        "SETUP_REQUIRED",
        503,
        "Complete the CMS database setup before editing images.",
      );
    if (request.method === "POST") {
      const form = await boundedUpload(request);
      const file = form.get("file");
      if (
        !(file instanceof File) ||
        form.getAll("file").length !== 1 ||
        form.getAll("publicProfessionalAsset").length !== 1 ||
        form.get("publicProfessionalAsset") !== "true" ||
        [...form.keys()].some(
          (key) => !["file", "publicProfessionalAsset"].includes(key),
        )
      )
        throw new ContentFailure(
          "VALIDATION_ERROR",
          400,
          "Confirm that this image is approved for public professional use.",
        );
      if (file.size > MAX_MEDIA_BYTES)
        throw new ContentFailure(
          "VALIDATION_ERROR",
          400,
          "Choose an image no larger than 5 MiB.",
        );
      const bytes = new Uint8Array(await file.arrayBuffer());
      const kind = imageKind(bytes, file.type);
      const id = crypto.randomUUID(),
        name = `${id}.${kind.extension}`;
      const { error } = await storage.upload(name, bytes, {
        contentType: kind.mime,
        upsert: false,
        cacheControl: "3600",
      });
      if (error)
        throw new ContentFailure(
          "SERVICE_UNAVAILABLE",
          503,
          "The image could not be saved. Check storage setup or quota and try again.",
        );
      const audit = await session.client.rpc("record_media_event", {
        action: "create",
        resource_id: id,
      });
      if (audit.error) {
        const rollback = await storage.remove([name]);
        throw new ContentFailure(
          "SERVICE_UNAVAILABLE",
          503,
          rollback.error
            ? "The upload could not be audited or removed. Reload the library and contact the site owner before retrying."
            : "The upload was removed because its audit record could not be saved. Try again later.",
        );
      }
      return session.finish(
        Response.json(
          { data: { name, url: storage.getPublicUrl(name).data.publicUrl } },
          { status: 201 },
        ),
      );
    }
    if (request.method === "DELETE") {
      const { name } = z
        .object({ name: z.string().regex(mediaNamePattern) })
        .strict()
        .parse(await readJsonBody(request));
      const used = await session.client
        .from("doctor_profile")
        .select("id")
        .eq("image_path", name)
        .limit(1);
      if (used.error)
        throw new ContentFailure(
          "SERVICE_UNAVAILABLE",
          503,
          "Unable to check image usage.",
        );
      if (used.data?.length)
        throw new ContentFailure(
          "CONFLICT",
          409,
          "Remove this photo from the doctor profile before deleting it.",
        );
      const { error } = await storage.remove([name]);
      if (error)
        throw new ContentFailure(
          "SERVICE_UNAVAILABLE",
          503,
          "Unable to delete this image.",
        );
      const audit = await session.client.rpc("record_media_event", {
        action: "delete",
        resource_id: name.split(".")[0],
      });
      if (audit.error)
        throw new ContentFailure(
          "SERVICE_UNAVAILABLE",
          503,
          "The image was removed, but its audit record could not be saved. Contact the site owner.",
        );
      return session.finish(Response.json({ data: { deleted: true } }));
    }
    throw new ContentFailure("METHOD_NOT_ALLOWED", 405, "Method not allowed.");
  } catch (error) {
    const response = contentError(
      error instanceof z.ZodError
        ? new ContentFailure(
            "VALIDATION_ERROR",
            400,
            "Use a valid image name or page number.",
          )
        : error,
    );
    return session ? session.finish(response) : response;
  }
}
