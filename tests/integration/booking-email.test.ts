import { beforeAll, afterAll, beforeEach, afterEach, it, expect } from "vitest";
import type { PGlite } from "@electric-sql/pglite";
import { migratedTestDatabase } from "../../scripts/lib/test-database.mjs";
import { readFileSync } from "node:fs";
let db: PGlite;
const clinic = "00000000-0000-4000-8000-000000000010",
  service = "00000000-0000-4000-8000-000000000020";
const email = "a".repeat(64),
  code = "b".repeat(64),
  proof = "c".repeat(64);
async function role(name = "service_role") {
  await db.exec(`set local role ${name}`);
  await db.query("select set_config('request.jwt.claim.role',$1,true)", [name]);
}
async function issue(id = crypto.randomUUID(), hash = email) {
  return {
    id,
    allowed: (
      await db.query<{ value: boolean }>(
        "select public.request_booking_email($1,$2,$3,$4) as value",
        [id, hash, code, crypto.randomUUID().replaceAll("-", "").repeat(2)],
      )
    ).rows[0].value,
  };
}
async function verify(id: string, hash = email, digest = code) {
  return (
    await db.query<{ value: boolean }>(
      "select public.verify_booking_email($1,$2,$3,$4) as value",
      [id, hash, digest, proof],
    )
  ).rows[0].value;
}
async function rejected(sql: string) {
  await db.exec("savepoint probe");
  await expect(db.exec(sql)).rejects.toThrow(/permission denied/);
  await db.exec("rollback to savepoint probe");
}
beforeAll(async () => {
  db = await migratedTestDatabase();
  await db.exec(readFileSync("supabase/verify-booking-email.sql", "utf8"));
  await db.exec(`update private.scheduling_settings set enabled=true;
    insert into public.clinics(id,name,address,active,published) values('${clinic}','Synthetic','Synthetic',true,true);
    insert into public.services(id,name,duration_minutes,published) values('${service}','Synthetic',30,true);
    insert into public.availability_rules(clinic_id,weekday,local_start,local_end,slot_minutes) select '${clinic}',d,'09:00','12:00',30 from generate_series(0,6)d;`);
}, 30000);
beforeEach(() => db.exec("begin"));
afterEach(() => db.exec("rollback"));
afterAll(() => db.close());

it("denies anonymous/staff verification RPCs and all direct state access", async () => {
  for (const name of ["anon", "authenticated"]) {
    await role(name);
    await rejected(
      "select public.request_booking_email(gen_random_uuid(),'a','b','c')",
    );
    await rejected(
      "select public.verify_booking_email(gen_random_uuid(),'a','b','c')",
    );
    await rejected("select public.invalidate_booking_email(gen_random_uuid())");
    await rejected("select * from private.booking_email_verifications");
  }
});
it("persists five incorrect attempts and rejects the correct sixth code", async () => {
  await role();
  const item = await issue();
  expect(item.allowed).toBe(true);
  for (let i = 0; i < 5; i++)
    expect(await verify(item.id, email, "d".repeat(64))).toBe(false);
  expect(await verify(item.id)).toBe(false);
  await db.exec("reset role");
  expect(
    (
      await db.query<{ attempts: number }>(
        "select attempts from private.booking_email_verifications",
      )
    ).rows[0].attempts,
  ).toBe(5);
});
it("binds codes to one email and rejects expired or repeated verification", async () => {
  await role();
  const item = await issue();
  expect(await verify(item.id, "d".repeat(64))).toBe(false);
  expect(await verify(item.id)).toBe(true);
  expect(await verify(item.id)).toBe(false);
  await db.exec(
    "reset role;update private.booking_email_verifications set expires_at=now(),proof_hash=null",
  );
  await role();
  expect(await verify(item.id)).toBe(false);
});
it("enforces cooldown, invalidates older proofs on resend and retains quota metadata", async () => {
  await role();
  const item = await issue();
  expect(await verify(item.id)).toBe(true);
  expect((await issue()).allowed).toBe(false);
  await db.exec(
    "reset role;update private.booking_email_verifications set created_at=now()-interval '61 seconds'",
  );
  await role();
  expect((await issue()).allowed).toBe(true);
  await db.exec("reset role");
  const rows = (
    await db.query<{ proof_hash: string | null; expired: boolean }>(
      "select proof_hash,expires_at<=now() as expired from private.booking_email_verifications where id=$1",
      [item.id],
    )
  ).rows;
  expect(rows[0]).toEqual({ proof_hash: null, expired: true });
  expect(
    (await db.query("select id from private.booking_email_verifications")).rows,
  ).toHaveLength(2);
});
it("caps the rolling daily budget before sending additional emails", async () => {
  await db.exec(
    `insert into private.booking_email_verifications(id,email_hash,code_hash) select gen_random_uuid(),'${email}','${code}' from generate_series(1,200)`,
  );
  await role();
  expect((await issue(crypto.randomUUID(), "e".repeat(64))).allowed).toBe(
    false,
  );
});
it("requires proof and consumes it only with a successful booking, preserving retry", async () => {
  await role();
  const item = await issue();
  expect(await verify(item.id)).toBe(true);
  const start = (
    await db.query<{ start: string }>(
      "select (((now() at time zone 'Asia/Karachi')::date+1+time '09:00') at time zone 'Asia/Karachi')::text as start",
    )
  ).rows[0].start;
  const input = {
    clinic_id: clinic,
    service_id: service,
    starts_at: start,
    contact_name: "Synthetic",
    contact_phone: "00000000000",
    contact_email: "synthetic@example.com",
    idempotency_key: crypto.randomUUID(),
    challenge_hash: "f".repeat(64),
    email_verification_id: item.id,
    verification_email_hash: email,
    email_proof_hash: proof,
  };
  async function book(value: object) {
    return (
      await db.query<{ value: unknown }>(
        "select public.book_appointment($1::jsonb) as value",
        [JSON.stringify(value)],
      )
    ).rows[0].value;
  }
  await db.exec("savepoint probe");
  await expect(
    book({ ...input, email_proof_hash: "e".repeat(64) }),
  ).rejects.toThrow(/EMAIL_VERIFICATION_REQUIRED/);
  await db.exec("rollback to savepoint probe");
  await expect(
    book({
      ...input,
      starts_at: new Date(Date.parse(start) + 60000).toISOString(),
    }),
  ).rejects.toThrow(/SLOT_UNAVAILABLE/);
  await db.exec("rollback to savepoint probe");
  const first = await book(input);
  expect(await book(input)).toEqual(first);
  await db.exec("savepoint second");
  await expect(
    book({ ...input, idempotency_key: crypto.randomUUID() }),
  ).rejects.toThrow(/EMAIL_VERIFICATION_REQUIRED/);
  await db.exec("rollback to savepoint second");
  await db.exec("reset role");
  expect(
    (
      await db.query<{ consumed_key: string }>(
        "select consumed_key from private.booking_email_verifications where id=$1",
        [item.id],
      )
    ).rows[0].consumed_key,
  ).toBe(input.idempotency_key);
});
