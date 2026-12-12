import { contentDefinitions } from "./definitions";
import { parseContent, type ContentResource } from "./model";

// Shared schemas give immediate field feedback; the API revalidates independently.
export function contentFormValues(resource: ContentResource, form: FormData) {
  const content: Record<string, unknown> = {};
  for (const field of contentDefinitions[resource].fields) {
    const raw = String(form.get(field.key) ?? "").trim();
    const date = field.kind === "datetime-local" && raw ? new Date(raw) : null;
    content[field.key] =
      field.kind === "checkbox"
        ? form.has(field.key)
        : field.nullable && raw === ""
          ? null
          : field.kind === "number"
            ? raw === ""
              ? NaN
              : Number(raw)
            : date && !Number.isNaN(date.getTime())
              ? date.toISOString()
              : raw;
  }
  return parseContent(resource, content);
}
