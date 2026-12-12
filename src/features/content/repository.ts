import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Insert } from "../../types/database";
import {
  ContentFailure,
  contentSchemas,
  contentTables,
  parseRecord,
  type ContentResource,
  type ContentRecord,
} from "./model";

export interface ContentRepository {
  list(
    resource: ContentResource,
    page: number,
    limit: number,
    publicOnly: boolean,
  ): Promise<{ items: ContentRecord[]; hasMore: boolean }>;
  find(resource: ContentResource, id: string): Promise<ContentRecord | null>;
  article(slug: string): Promise<ContentRecord | null>;
  create(
    resource: ContentResource,
    input: Record<string, unknown>,
  ): Promise<ContentRecord>;
  update(
    resource: ContentResource,
    id: string,
    input: Record<string, unknown>,
    expected: string,
  ): Promise<ContentRecord>;
  remove(
    resource: ContentResource,
    id: string,
    expected: string,
  ): Promise<void>;
}
function fail(error: { code?: string }): never {
  if (error.code === "42501")
    throw new ContentFailure(
      "FORBIDDEN",
      403,
      "You cannot change this content.",
    );
  if (error.code === "23505" || error.code === "23503")
    throw new ContentFailure(
      "CONFLICT",
      409,
      "This change conflicts with existing or referenced content.",
    );
  if (error.code === "23514" || error.code === "22007")
    throw new ContentFailure(
      "VALIDATION_ERROR",
      400,
      "Check the content values.",
    );
  throw new ContentFailure(
    "SERVICE_UNAVAILABLE",
    503,
    "Content is temporarily unavailable.",
  );
}
const columns = (resource: ContentResource) =>
  [
    "id",
    ...Object.keys(contentSchemas[resource].shape),
    "created_at",
    "updated_at",
  ].join(",");

export function contentRepository(
  client: SupabaseClient<Database>,
): ContentRepository {
  async function ready() {
    const { data, error } = await client.rpc("cms_schema_version");
    if (error || data !== 1)
      throw new ContentFailure(
        "SETUP_REQUIRED",
        503,
        "Content editing is unavailable until the site owner completes database setup.",
      );
  }
  async function withParent(
    resource: ContentResource,
    input: Record<string, unknown>,
  ) {
    if (resource !== "qualifications" && resource !== "experiences")
      return input;
    const { data, error } = await client
      .from("doctor_profile")
      .select("id")
      .eq("singleton", true)
      .maybeSingle();
    if (error) fail(error);
    if (!data)
      throw new ContentFailure(
        "CONFLICT",
        409,
        "Create the doctor profile before adding qualifications or experience.",
      );
    return { ...input, profile_id: data.id };
  }
  return {
    async list(resource, page, limit, publicOnly) {
      let query = client
        .from(contentTables[resource])
        .select(columns(resource));
      if (publicOnly) {
        query = query.eq("published", true);
        if (resource === "clinics") query = query.filter("active", "eq", true);
        if (resource === "articles")
          query = query.lte("published_at", new Date().toISOString());
        if (resource === "testimonials")
          query = query
            .filter("consent_granted", "eq", true)
            .filter("moderation_status", "eq", "approved");
      }
      const sort =
        resource === "qualifications" || resource === "experiences"
          ? "sort_order"
          : "created_at";
      const { data, error } = await query
        .order(sort, { ascending: sort === "sort_order" })
        .order("id")
        .range(page * limit, (page + 1) * limit);
      if (error) fail(error);
      return {
        items: (data ?? [])
          .slice(0, limit)
          .map((row) => parseRecord(resource, row)),
        hasMore: (data?.length ?? 0) > limit,
      };
    },
    async find(resource, id) {
      const { data, error } = await client
        .from(contentTables[resource])
        .select(columns(resource))
        .eq("id", id)
        .maybeSingle();
      if (error) fail(error);
      return data ? parseRecord(resource, data) : null;
    },
    async article(slug) {
      const { data, error } = await client
        .from("articles")
        .select(columns("articles"))
        .eq("slug", slug)
        .eq("published", true)
        .lte("published_at", new Date().toISOString())
        .maybeSingle();
      if (error) fail(error);
      return data ? parseRecord("articles", data) : null;
    },
    async create(resource, input) {
      await ready();
      const values = await withParent(resource, input);
      // Explicit table adapters preserve SDK types across the runtime resource union.
      const writes = {
        profile: () =>
          client
            .from("doctor_profile")
            .insert(values as Insert<"doctor_profile">),
        qualifications: () =>
          client
            .from("qualifications")
            .insert(values as Insert<"qualifications">),
        experiences: () =>
          client.from("experiences").insert(values as Insert<"experiences">),
        clinics: () =>
          client.from("clinics").insert(values as Insert<"clinics">),
        services: () =>
          client.from("services").insert(values as Insert<"services">),
        articles: () =>
          client.from("articles").insert(values as Insert<"articles">),
        publications: () =>
          client.from("publications").insert(values as Insert<"publications">),
        testimonials: () =>
          client.from("testimonials").insert(values as Insert<"testimonials">),
      };
      const { data, error } = await writes[resource]()
        .select(columns(resource))
        .single();
      if (error) fail(error);
      return parseRecord(resource, data);
    },
    async update(resource, id, input, expected) {
      await ready();
      const writes = {
        profile: () =>
          client
            .from("doctor_profile")
            .update(
              input as Database["public"]["Tables"]["doctor_profile"]["Update"],
            ),
        qualifications: () =>
          client
            .from("qualifications")
            .update(
              input as Database["public"]["Tables"]["qualifications"]["Update"],
            ),
        experiences: () =>
          client
            .from("experiences")
            .update(
              input as Database["public"]["Tables"]["experiences"]["Update"],
            ),
        clinics: () =>
          client
            .from("clinics")
            .update(input as Database["public"]["Tables"]["clinics"]["Update"]),
        services: () =>
          client
            .from("services")
            .update(
              input as Database["public"]["Tables"]["services"]["Update"],
            ),
        articles: () =>
          client
            .from("articles")
            .update(
              input as Database["public"]["Tables"]["articles"]["Update"],
            ),
        publications: () =>
          client
            .from("publications")
            .update(
              input as Database["public"]["Tables"]["publications"]["Update"],
            ),
        testimonials: () =>
          client
            .from("testimonials")
            .update(
              input as Database["public"]["Tables"]["testimonials"]["Update"],
            ),
      };
      const { data, error } = await writes[resource]()
        .eq("id", id)
        .eq("updated_at", expected)
        .select(columns(resource))
        .maybeSingle();
      if (error) fail(error);
      if (!data)
        throw new ContentFailure(
          "CONFLICT",
          409,
          "This content changed or was removed. Reload before editing again.",
        );
      return parseRecord(resource, data);
    },
    async remove(resource, id, expected) {
      await ready();
      const { data, error } = await client
        .from(contentTables[resource])
        .delete()
        .eq("id", id)
        .eq("updated_at", expected)
        .select("id")
        .maybeSingle();
      if (error) fail(error);
      if (!data)
        throw new ContentFailure(
          "CONFLICT",
          409,
          "This content changed or was removed. Reload before deleting again.",
        );
    },
  };
}
