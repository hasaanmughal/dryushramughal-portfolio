import "server-only";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { requireStaff } from "../auth/model";
import { createRequestSession } from "../auth/request-session";
import {
  assertSameOrigin,
  authError,
  readJsonBody,
} from "../../lib/security/auth-http";
import { parseAuthEnvironment } from "../../lib/validation/environment";
import { createPublicClient } from "../../lib/supabase/public";
import {
  ContentFailure,
  pagination,
  parseContent,
  recordId,
  resourceName,
  updateEnvelope,
} from "./model";
import { contentRepository } from "./repository";

export function contentError(error: unknown) {
  if (!(error instanceof ContentFailure)) return authError(error);
  const response = Response.json(
    {
      error: {
        code: error.code,
        message: error.message,
        ...(error.fields ? { fields: error.fields } : {}),
      },
    },
    { status: error.status },
  );
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function adminContent(
  request: NextRequest,
  resourceInput: string,
  idInput?: string,
) {
  let session: ReturnType<typeof createRequestSession> | undefined;
  try {
    session = createRequestSession(request);
    await requireStaff(session.gateway, ["doctor"]);
    if (request.method !== "GET")
      assertSameOrigin(
        request,
        parseAuthEnvironment(process.env).NEXT_PUBLIC_SITE_URL,
      );
    const resource = resourceName(resourceInput);
    const repo = contentRepository(session.client);
    const id = idInput === undefined ? undefined : recordId.parse(idInput);
    let data;
    let status = 200;
    if (request.method === "GET") {
      if (id) {
        data = await repo.find(resource, id);
        if (!data)
          throw new ContentFailure("NOT_FOUND", 404, "Content not found.");
      } else {
        const { page, limit } = pagination(new URL(request.url));
        data = await repo.list(resource, page, limit, false);
      }
    } else if (request.method === "POST" && !id) {
      data = await repo.create(
        resource,
        parseContent(resource, await readJsonBody(request, 512 * 1024)),
      );
      status = 201;
    } else if (request.method === "PUT" && id) {
      const envelope = updateEnvelope.parse(
        await readJsonBody(request, 512 * 1024),
      );
      data = await repo.update(
        resource,
        id,
        parseContent(resource, envelope.content),
        envelope.expected_updated_at,
      );
    } else if (request.method === "DELETE" && id) {
      const { expected_updated_at } = z
        .object({ expected_updated_at: z.iso.datetime({ offset: true }) })
        .strict()
        .parse(await readJsonBody(request, 8192));
      await repo.remove(resource, id, expected_updated_at);
      data = { deleted: true };
    } else
      throw new ContentFailure(
        "METHOD_NOT_ALLOWED",
        405,
        "Method not allowed.",
      );
    return session.finish(Response.json({ data }, { status }));
  } catch (error) {
    const safe =
      error instanceof z.ZodError
        ? new ContentFailure(
            "VALIDATION_ERROR",
            400,
            "Use a valid record identifier and request format.",
          )
        : error;
    const response = contentError(safe);
    return session ? session.finish(response) : response;
  }
}

export async function publicContent(request: Request, resourceInput: string) {
  try {
    const resource = resourceName(resourceInput);
    const { page, limit } = pagination(new URL(request.url));
    const data = await contentRepository(createPublicClient()).list(
      resource,
      page,
      limit,
      true,
    );
    return Response.json(
      { data },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return contentError(error);
  }
}
