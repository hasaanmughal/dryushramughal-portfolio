import { createClient } from "@supabase/supabase-js";
import { randomUUID, randomBytes } from "node:crypto";

// Explicit manual acceptance. Never uses existing staff credentials or overwrites
// an existing profile. Cleanup touches only records/accounts created in this run.
const accounts = new Set(),
  records = [],
  assets = new Set(),
  checks = [];
let admin,
  doctor,
  stage = "configuration",
  failed = false;
const check = (condition, label) => {
  if (!condition) throw new Error(label);
  checks.push(label);
};
const networkFetch = (input, init) =>
  fetch(input, { ...init, signal: AbortSignal.timeout(20000) });
try {
  if (!process.argv.includes("--synthetic"))
    throw new Error("Explicit synthetic flag required");
  const {
    NEXT_PUBLIC_SUPABASE_URL: url,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key,
    SUPABASE_SERVICE_ROLE_KEY: secret,
    NEXT_PUBLIC_SITE_URL: site,
  } = process.env;
  if (!url || !key || !secret || !site)
    throw new Error("Missing configuration");
  const origin = new URL(site).origin;
  if (!["localhost", "127.0.0.1"].includes(new URL(origin).hostname))
    throw new Error("Local app origin required");
  admin = createClient(url, secret, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  function http() {
    const cookies = new Map();
    return async (path, method = "GET", body) => {
      const multipart = body instanceof FormData;
      const response = await networkFetch(origin + path, {
        method,
        redirect: "manual",
        headers: {
          origin,
          cookie: [...cookies]
            .map(([name, value]) => `${name}=${value}`)
            .join("; "),
          ...(!multipart ? { "Content-Type": "application/json" } : {}),
        },
        ...(body === undefined
          ? {}
          : { body: multipart ? body : JSON.stringify(body) }),
      });
      for (const header of response.headers.getSetCookie()) {
        const pair = header.split(";")[0],
          split = pair.indexOf("=");
        if (/max-age=0(?:;|$)/i.test(header))
          cookies.delete(pair.slice(0, split));
        else cookies.set(pair.slice(0, split), pair.slice(split + 1));
      }
      return response;
    };
  }
  async function account(role) {
    const email = `cms-check-${randomUUID()}@example.invalid`,
      password = randomBytes(32).toString("base64url");
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error || !data.user) throw new Error("Fixture account failed");
    accounts.add(data.user.id);
    const inserted = await admin
      .from("staff_profiles")
      .insert({ id: data.user.id, role, active: true });
    if (inserted.error) throw new Error("Fixture role failed");
    const request = http();
    check(
      (await request("/api/v1/auth/login", "POST", { email, password }))
        .status === 200,
      `synthetic_${role}_login`,
    );
    return request;
  }
  stage = "staff_setup";
  doctor = await account("doctor");
  const receptionist = await account("receptionist");
  check(
    (await http()("/api/v1/admin/content/services")).status === 401,
    "anonymous_cms_denied",
  );
  check(
    (await receptionist("/api/v1/admin/content/services")).status === 403,
    "receptionist_cms_denied",
  );
  check(
    (
      await receptionist("/api/v1/admin/content/services", "POST", {
        name: "Synthetic",
        duration_minutes: 30,
      })
    ).status === 403,
    "receptionist_write_denied",
  );

  const marker = `Synthetic CMS check ${randomUUID()}`;
  const profileList = await doctor("/api/v1/admin/content/profile");
  check(profileList.status === 200, "doctor_draft_access");
  const ownsProfile = (await profileList.json()).data.items.length === 0;
  const payloads = {
    ...(ownsProfile
      ? {
          profile: {
            display_name: marker + " (not a real professional)",
            biography: "Temporary synthetic verification text",
            published: false,
          },
          qualifications: {
            degree: "Synthetic fixture, not a real qualification",
            institution: "Synthetic",
            published: false,
          },
          experiences: {
            position: "Synthetic fixture, not a real position",
            affiliation: "Synthetic",
            started_on: "2026-01-01",
            published: false,
          },
        }
      : {}),
    clinics: {
      name: marker,
      address: "Synthetic test address; not an operational clinic",
      published: false,
      active: false,
    },
    services: {
      name: marker,
      description: "Temporary synthetic fixture; not bookable",
      duration_minutes: 30,
      fee_pkr: 0,
      published: false,
    },
    articles: {
      slug: `synthetic-cms-${randomUUID()}`,
      title: marker,
      body: "<script>synthetic</script>",
      published: false,
    },
    publications: {
      title: marker,
      citation: "Synthetic fixture; not a real citation",
      published: false,
    },
    testimonials: {
      display_name: "Synthetic fixture",
      body: "Synthetic fixture, not a real review",
      published: false,
    },
  };
  for (const [resource, payload] of Object.entries(payloads)) {
    stage = `create_${resource}`;
    const response = await doctor(
      `/api/v1/admin/content/${resource}`,
      "POST",
      payload,
    );
    check(response.status === 201, `${resource}_draft_created`);
    records.push({ resource, row: (await response.json()).data });
  }
  if (!ownsProfile)
    checks.push("existing_profile_preserved_profile_tests_skipped");
  const fixture = (name) => records.find((item) => item.resource === name);
  async function update(item, content, expected = item.row.updated_at) {
    const response = await doctor(
      `/api/v1/admin/content/${item.resource}/${item.row.id}`,
      "PUT",
      { content, expected_updated_at: expected },
    );
    if (response.ok) item.row = (await response.json()).data;
    return response;
  }
  stage = "edit_conflicts";
  const service = fixture("services"),
    originalRevision = service.row.updated_at;
  const servicePayload = { ...payloads.services, fee_pkr: 123 };
  check(
    (await update(service, servicePayload)).status === 200,
    "service_edit_saved",
  );
  check(
    (await update(service, servicePayload, originalRevision)).status === 409,
    "stale_edit_rejected",
  );
  check(
    (
      await doctor("/api/v1/admin/content/services", "POST", {
        name: marker,
        duration_minutes: -1,
      })
    ).status === 400,
    "invalid_service_rejected",
  );
  const article = fixture("articles");
  stage = "publication_visibility";
  const publicHas = async () => {
    const response = await http()("/api/v1/content/articles?limit=50");
    if (response.status !== 200) throw new Error("Public content unavailable");
    return (await response.json()).data.items.some(
      (item) => item.id === article.row.id,
    );
  };
  check(!(await publicHas()), "draft_article_hidden");
  check(
    (
      await update(article, {
        ...payloads.articles,
        published: true,
        published_at: new Date(Date.now() + 86400000).toISOString(),
      })
    ).status === 200,
    "article_scheduled",
  );
  check(!(await publicHas()), "future_article_hidden");
  check(
    (
      await update(article, {
        ...payloads.articles,
        published: true,
        published_at: new Date(Date.now() - 60000).toISOString(),
      })
    ).status === 200,
    "article_published",
  );
  check(await publicHas(), "published_article_visible");
  const publicPage = await http()(`/articles/${payloads.articles.slug}`);
  check(
    publicPage.status === 200 &&
      (await publicPage.text()).includes(
        "&lt;script&gt;synthetic&lt;/script&gt;",
      ),
    "article_html_escaped",
  );
  check(
    (await update(article, payloads.articles)).status === 200 &&
      !(await publicHas()),
    "unpublished_article_hidden_immediately",
  );

  stage = "professional_media";
  const form = new FormData();
  form.set(
    "file",
    new File(
      [
        Buffer.from(
          "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j6KkAAAAASUVORK5CYII=",
          "base64",
        ),
      ],
      "synthetic.png",
      { type: "image/png" },
    ),
  );
  form.set("publicProfessionalAsset", "true");
  const upload = await doctor("/api/v1/admin/media", "POST", form);
  check(upload.status === 201, "public_image_uploaded");
  const asset = (await upload.json()).data;
  assets.add(asset.name);
  const list = await doctor("/api/v1/admin/media");
  check(
    list.status === 200 &&
      (await list.json()).data.items.some((item) => item.name === asset.name),
    "image_listed",
  );
  if (ownsProfile) {
    const profile = fixture("profile");
    check(
      (await update(profile, { ...payloads.profile, image_path: asset.name }))
        .status === 200,
      "profile_photo_selected",
    );
    check(
      (await doctor("/api/v1/admin/media", "DELETE", { name: asset.name }))
        .status === 409,
      "referenced_image_delete_rejected",
    );
    check(
      (await update(profile, payloads.profile)).status === 200,
      "profile_photo_cleared",
    );
  }
  check(
    (await doctor("/api/v1/admin/media", "DELETE", { name: asset.name }))
      .status === 200,
    "image_deleted",
  );
  assets.delete(asset.name);
} catch {
  failed = true;
  console.error(
    `CMS acceptance stopped at ${stage}. No provider payloads, identities or credentials were printed.`,
  );
} finally {
  let cleanupFailures = 0;
  if (doctor) {
    for (const item of [...records].reverse()) {
      try {
        const response = await doctor(
          `/api/v1/admin/content/${item.resource}/${item.row.id}`,
        );
        if (response.status === 404) continue;
        if (response.status !== 200) {
          cleanupFailures++;
          continue;
        }
        const current = (await response.json()).data;
        if (
          (
            await doctor(
              `/api/v1/admin/content/${item.resource}/${item.row.id}`,
              "DELETE",
              { expected_updated_at: current.updated_at },
            )
          ).status !== 200
        )
          cleanupFailures++;
      } catch {
        cleanupFailures++;
      }
    }
    for (const name of assets) {
      try {
        if (
          (await doctor("/api/v1/admin/media", "DELETE", { name })).status !==
          200
        )
          cleanupFailures++;
      } catch {
        cleanupFailures++;
      }
    }
  }
  let removed = 0;
  for (const id of accounts) {
    try {
      const result = await admin.auth.admin.deleteUser(id);
      if (!result.error) removed++;
      else cleanupFailures++;
    } catch {
      cleanupFailures++;
    }
  }
  console.log(
    JSON.stringify({
      checksPassed: checks,
      syntheticAccountsCreated: accounts.size,
      syntheticAccountsRemoved: removed,
      syntheticRecordsCreated: records.length,
      cleanupComplete: cleanupFailures === 0,
    }),
  );
  if (failed || cleanupFailures) process.exitCode = 1;
}
