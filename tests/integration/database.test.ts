import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { migratedTestDatabase } from "../../scripts/lib/test-database.mjs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

let db: PGlite;
const clinicA = "00000000-0000-4000-8000-000000000010";
const clinicB = "00000000-0000-4000-8000-000000000011";
const service = "00000000-0000-4000-8000-000000000020";
const doctor = "00000000-0000-4000-8000-000000000100";
const receptionist = "00000000-0000-4000-8000-000000000101";
const inactive = "00000000-0000-4000-8000-000000000102";
const outsider = "00000000-0000-4000-8000-000000000103";

/** Always roll back identity changes, writes and failures between policy probes. */
async function asRole(
  role: "anon" | "authenticated" | "service_role",
  user: string | null,
  sql: string,
) {
  await db.exec("begin");
  try {
    await db.exec(`set local role ${role}`);
    await db.query("select set_config('request.jwt.claim.sub', $1, true)", [
      user ?? "",
    ]);
    return await db.query(sql);
  } finally {
    await db.exec("rollback");
  }
}

function booking(
  clinic: string,
  start: string,
  end: string,
  key = crypto.randomUUID(),
  status = "requested",
) {
  return db.query(
    `insert into public.appointments
    (clinic_id, service_id, starts_at, ends_at, contact_name, contact_phone, idempotency_key, request_hash, status)
    values ($1, $2, $3, $4, 'Synthetic contact', '00000000000', $5, $6, $7) returning id`,
    [clinic, service, start, end, key, "a".repeat(64), status],
  );
}

beforeAll(async () => {
  db = await migratedTestDatabase();
  await db.exec(readFileSync("supabase/seed.sql", "utf8"));
  await db.query("insert into auth.users values ($1), ($2), ($3), ($4)", [
    doctor,
    receptionist,
    inactive,
    outsider,
  ]);
  await db.query(
    "insert into public.staff_profiles (id, role, active) values ($1, 'doctor', true), ($2, 'receptionist', true), ($3, 'doctor', false)",
    [doctor, receptionist, inactive],
  );
  await db.exec(`insert into public.services (name, duration_minutes, published) values ('Synthetic published service', 30, true);
    insert into public.qualifications (profile_id, degree, institution, published)
    values ('00000000-0000-4000-8000-000000000001', 'Synthetic degree', 'Synthetic institution', true);`);
}, 30000);

afterAll(async () => {
  await db.close();
});

describe("migrations and database invariants", () => {
  it("gives trusted provisioning lookup/insert access without update/delete access", async () => {
    const inserted = await asRole(
      "service_role",
      null,
      `insert into public.staff_profiles (id, role, active) values ('${outsider}', 'receptionist', true) returning id`,
    );
    expect(inserted.rows).toHaveLength(1);
    expect(
      (
        await asRole(
          "service_role",
          null,
          "select id from public.staff_profiles",
        )
      ).rows.length,
    ).toBeGreaterThan(0);
    await expect(
      asRole(
        "service_role",
        null,
        "update public.staff_profiles set active = false",
      ),
    ).rejects.toThrow("permission denied");
    await expect(
      asRole("service_role", null, "delete from public.staff_profiles"),
    ).rejects.toThrow("permission denied");
  });
  it("passes the owner-facing read-only hosted schema verification", async () => {
    const results = await db.exec(readFileSync("supabase/verify.sql", "utf8"));
    expect(
      results.some((result) =>
        result.rows.some((row) => row.result === "SCHEMA_CHECKS_PASSED"),
      ),
    ).toBe(true);
  });
  it("enables RLS on every application table", async () => {
    const result = await db.query<{ relname: string; relrowsecurity: boolean }>(
      "select relname, relrowsecurity from pg_class join pg_namespace n on n.oid = relnamespace where n.nspname = 'public' and relkind = 'r'",
    );
    expect(result.rows).toHaveLength(15);
    expect(result.rows.every((row) => row.relrowsecurity)).toBe(true);
  });
  it("rejects invalid timezone, duration and unapproved testimonial publication", async () => {
    await expect(
      db.exec("update public.clinics set timezone = 'Invalid/Zone'"),
    ).rejects.toThrow("Invalid clinic timezone");
    await expect(
      db.exec("update public.services set duration_minutes = 0"),
    ).rejects.toThrow();
    await expect(
      db.exec(
        "insert into public.testimonials (display_name, body, published) values ('Synthetic', 'Synthetic text', true)",
      ),
    ).rejects.toThrow();
  });
  it("rejects overlapping requests across clinics and allows adjacent slots", async () => {
    await booking(clinicA, "2030-01-01T09:00:00Z", "2030-01-01T09:30:00Z");
    await expect(
      booking(clinicB, "2030-01-01T09:15:00Z", "2030-01-01T09:45:00Z"),
    ).rejects.toThrow();
    await expect(
      booking(clinicB, "2030-01-01T09:30:00Z", "2030-01-01T10:00:00Z"),
    ).resolves.toBeDefined();
  });
  it("protects confirmed capacity while permitting cancelled overlaps", async () => {
    await booking(
      clinicA,
      "2030-01-02T09:00:00Z",
      "2030-01-02T09:30:00Z",
      crypto.randomUUID(),
      "confirmed",
    );
    await expect(
      booking(clinicB, "2030-01-02T09:00:00Z", "2030-01-02T09:30:00Z"),
    ).rejects.toThrow();
    await expect(
      booking(
        clinicB,
        "2030-01-02T09:00:00Z",
        "2030-01-02T09:30:00Z",
        crypto.randomUUID(),
        "cancelled",
      ),
    ).resolves.toBeDefined();
  });
  it("normalizes equivalent instants across timezone boundaries", async () => {
    await booking(
      clinicA,
      "2030-01-03T00:00:00+05:00",
      "2030-01-03T00:30:00+05:00",
    );
    await expect(
      booking(clinicB, "2030-01-02T19:15:00Z", "2030-01-02T19:45:00Z"),
    ).rejects.toThrow();
  });
  it("enforces unique idempotency keys and valid time ranges", async () => {
    const key = crypto.randomUUID();
    await booking(clinicA, "2030-01-04T09:00:00Z", "2030-01-04T09:30:00Z", key);
    await expect(
      booking(clinicB, "2030-01-04T10:00:00Z", "2030-01-04T10:30:00Z", key),
    ).rejects.toThrow();
    await expect(
      booking(clinicA, "2030-01-05T09:30:00Z", "2030-01-05T09:00:00Z"),
    ).rejects.toThrow();
  });
});

describe("RLS and table privileges", () => {
  it("atomically audits doctor content mutations without storing content payloads", async () => {
    await db.exec("begin");
    try {
      await db.exec("set local role authenticated");
      await db.query("select set_config('request.jwt.claim.sub', $1, true)", [
        doctor,
      ]);
      const inserted = await db.query<{ id: string }>(
        "insert into public.services (name,duration_minutes) values ('Synthetic audited service',30) returning id",
      );
      const events = await db.query<{
        actor_id: string;
        action: string;
        resource_type: string;
        resource_id: string;
      }>(
        "select actor_id,action,resource_type,resource_id from public.audit_logs where resource_id=$1",
        [inserted.rows[0].id],
      );
      expect(events.rows).toEqual([
        {
          actor_id: doctor,
          action: "create",
          resource_type: "service",
          resource_id: inserted.rows[0].id,
        },
      ]);
      await db.query("update public.services set fee_pkr=0 where id=$1", [
        inserted.rows[0].id,
      ]);
      await db.query("delete from public.services where id=$1", [
        inserted.rows[0].id,
      ]);
      expect(
        (
          await db.query<{ action: string }>(
            "select action from public.audit_logs where resource_id=$1",
            [inserted.rows[0].id],
          )
        ).rows.map((row) => row.action),
      ).toEqual(["create", "update", "delete"]);
    } finally {
      await db.exec("rollback");
    }
  });
  it("hides drafts, scheduled articles and unpublished parent credentials", async () => {
    await db.exec("begin");
    try {
      await db.exec("set local role authenticated");
      await db.query("select set_config('request.jwt.claim.sub', $1, true)", [
        doctor,
      ]);
      await db.exec(`insert into public.articles (slug,title,published,published_at) values
        ('synthetic-draft','Synthetic draft',false,null),
        ('synthetic-future','Synthetic future',true,now()+interval '1 day'),
        ('synthetic-visible','Synthetic visible',true,now()-interval '1 day');
        insert into public.testimonials(display_name,body,published,consent_granted,moderation_status)
        values ('Synthetic public','Synthetic text',true,true,'approved'), ('Synthetic draft','Synthetic text',false,false,'pending');`);
      await db.exec("set local role anon");
      expect((await db.query("select slug from public.articles")).rows).toEqual(
        [{ slug: "synthetic-visible" }],
      );
      expect(
        (await db.query("select body from public.testimonials")).rows,
      ).toHaveLength(1);
      expect(
        (await db.query("select id from public.qualifications")).rows,
      ).toHaveLength(0);
      await db.exec(
        "set local role authenticated; update public.doctor_profile set published=true; set local role anon",
      );
      expect(
        (await db.query("select id from public.qualifications")).rows,
      ).toHaveLength(1);
    } finally {
      await db.exec("rollback");
    }
  });
  it("denies receptionist and inactive inserts across every CMS table", async () => {
    const inserts = [
      "insert into public.doctor_profile(display_name) values ('Synthetic')",
      "insert into public.qualifications(profile_id,degree,institution) values ('00000000-0000-4000-8000-000000000001','Synthetic','Synthetic')",
      "insert into public.experiences(profile_id,position,affiliation,started_on) values ('00000000-0000-4000-8000-000000000001','Synthetic','Synthetic','2026-01-01')",
      "insert into public.clinics(name,address) values ('Synthetic','Synthetic')",
      "insert into public.services(name,duration_minutes) values ('Synthetic',30)",
      "insert into public.articles(slug,title) values ('synthetic-denied','Synthetic')",
      "insert into public.publications(title,citation) values ('Synthetic','Synthetic')",
      "insert into public.testimonials(display_name,body) values ('Synthetic','Synthetic')",
    ];
    for (const user of [receptionist, inactive])
      for (const sql of inserts)
        await expect(asRole("authenticated", user, sql)).rejects.toThrow();
  });
  it("allows only active doctor media writes and bounded public-image paths", async () => {
    const sql =
      "insert into storage.objects(bucket_id,name) values ('professional-assets','00000000-0000-4000-8000-000000000999.png') returning id";
    await expect(asRole("authenticated", doctor, sql)).resolves.toBeDefined();
    for (const user of [receptionist, inactive, outsider])
      await expect(asRole("authenticated", user, sql)).rejects.toThrow();
    await expect(asRole("anon", null, sql)).rejects.toThrow();
    await expect(
      asRole(
        "authenticated",
        doctor,
        "insert into storage.objects(bucket_id,name) values ('professional-assets','patient-document.svg')",
      ),
    ).rejects.toThrow();
    await expect(
      asRole(
        "authenticated",
        receptionist,
        "select public.record_media_event('create','00000000-0000-4000-8000-000000000999')",
      ),
    ).rejects.toThrow("Doctor media action required");
    await expect(
      asRole(
        "authenticated",
        doctor,
        "select public.record_media_event('update','00000000-0000-4000-8000-000000000999')",
      ),
    ).rejects.toThrow();
    expect(
      (
        await db.query(
          "select public,file_size_limit,allowed_mime_types from storage.buckets where id='professional-assets'",
        )
      ).rows,
    ).toEqual([
      {
        public: true,
        file_size_limit: 5242880,
        allowed_mime_types: ["image/jpeg", "image/png", "image/webp"],
      },
    ]);
  });
  it("only exposes published services and hides children of unpublished profile", async () => {
    expect(
      (await asRole("anon", null, "select * from public.services")).rows,
    ).toHaveLength(1);
    expect(
      (await asRole("anon", null, "select * from public.qualifications")).rows,
    ).toHaveLength(0);
    expect(
      (await asRole("anon", null, "select * from public.clinics")).rows,
    ).toHaveLength(0);
  });
  it("denies anonymous contact/schedule access and writes", async () => {
    for (const table of [
      "appointments",
      "appointment_events",
      "inquiries",
      "audit_logs",
      "staff_profiles",
      "availability_rules",
    ]) {
      await expect(
        asRole("anon", null, `select * from public.${table}`),
      ).rejects.toThrow("permission denied");
    }
    await expect(
      asRole("anon", null, "delete from public.services"),
    ).rejects.toThrow();
  });
  it("allows active doctor content management and draft visibility", async () => {
    expect(
      (await asRole("authenticated", doctor, "select * from public.services"))
        .rows,
    ).toHaveLength(2);
    await expect(
      asRole("authenticated", doctor, "update public.services set fee_pkr = 0"),
    ).resolves.toBeDefined();
  });
  it("allows receptionist schedules but rejects CMS writes and audit reads", async () => {
    expect(
      (
        await asRole(
          "authenticated",
          receptionist,
          "select * from public.appointments",
        )
      ).rows.length,
    ).toBeGreaterThan(0);
    expect(
      (
        await asRole(
          "authenticated",
          receptionist,
          "select * from public.services",
        )
      ).rows,
    ).toHaveLength(1);
    expect(
      (
        await asRole(
          "authenticated",
          receptionist,
          "update public.services set fee_pkr = 0 returning id",
        )
      ).rows,
    ).toHaveLength(0);
    expect(
      (
        await asRole(
          "authenticated",
          receptionist,
          "select * from public.audit_logs",
        )
      ).rows,
    ).toHaveLength(0);
  });
  it("denies inactive and unprovisioned users private data", async () => {
    for (const user of [inactive, outsider]) {
      expect(
        (
          await asRole(
            "authenticated",
            user,
            "select * from public.appointments",
          )
        ).rows,
      ).toHaveLength(0);
      expect(
        (await asRole("authenticated", user, "select * from public.services"))
          .rows,
      ).toHaveLength(1);
    }
  });
  it("prevents self-assignment and direct booking writes even by staff", async () => {
    for (const user of [doctor, receptionist, inactive, outsider]) {
      await expect(
        asRole(
          "authenticated",
          user,
          "update public.staff_profiles set role = 'doctor'",
        ),
      ).rejects.toThrow("permission denied");
      await expect(
        asRole("authenticated", user, "delete from public.appointments"),
      ).rejects.toThrow("permission denied");
    }
  });
});
