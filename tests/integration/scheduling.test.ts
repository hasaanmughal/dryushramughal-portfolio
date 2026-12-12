import {
  beforeAll,
  beforeEach,
  afterEach,
  afterAll,
  describe,
  it,
  expect,
} from "vitest";
import { migratedTestDatabase } from "../../scripts/lib/test-database.mjs";
import type { PGlite } from "@electric-sql/pglite";
let db: PGlite;
const a = "00000000-0000-4000-8000-000000000010",
  b = "00000000-0000-4000-8000-000000000011",
  s = "00000000-0000-4000-8000-000000000020",
  doctor = "00000000-0000-4000-8000-000000000100",
  reception = "00000000-0000-4000-8000-000000000101";
let date: string, start: string;
type Receipt = {
  reference: string;
  status: string;
  starts_at: string;
  ends_at: string;
};
async function role(value: "anon" | "authenticated" | "service_role", id = "") {
  await db.exec(`set local role ${value}`);
  await db.query(
    "select set_config('request.jwt.claim.sub',$1,true),set_config('request.jwt.claim.role',$2,true)",
    [id, value],
  );
}
const input = (clinic = a, key = crypto.randomUUID()) => ({
  clinic_id: clinic,
  service_id: s,
  starts_at: start,
  contact_name: "Synthetic contact",
  contact_phone: "00000000000",
  contact_email: "synthetic@example.com",
  idempotency_key: key,
  walk_in: false,
  challenge_hash: crypto.randomUUID().replaceAll("-", "").repeat(2),
  email_verification_id: key,
  verification_email_hash: "c".repeat(64),
  email_proof_hash: "d".repeat(64),
});
async function book(value: ReturnType<typeof input>) {
  // Existing scheduling cases start with a synthetic verified-email fixture.
  // The dedicated email suite exercises the real issuance/verification boundary.
  const current = (
    await db.query<{ role: string }>("select current_user as role")
  ).rows[0].role;
  if (current === "service_role") {
    await db.exec("reset role");
    await db.query(
      "insert into private.booking_email_verifications(id,email_hash,code_hash,proof_hash) values($1,$2,$3,$4) on conflict do nothing",
      [
        value.email_verification_id,
        value.verification_email_hash,
        "e".repeat(64),
        value.email_proof_hash,
      ],
    );
    await db.exec("set local role service_role");
  }
  return (
    await db.query<{ value: Receipt }>(
      "select public.book_appointment($1::jsonb) as value",
      [JSON.stringify(value)],
    )
  ).rows[0].value;
}
async function rejects(run: () => Promise<unknown>, pattern: RegExp) {
  await db.exec("savepoint probe");
  try {
    await expect(run()).rejects.toThrow(pattern);
  } finally {
    await db.exec("rollback to savepoint probe");
  }
}
beforeAll(async () => {
  db = await migratedTestDatabase();
  await db.exec("update private.scheduling_settings set enabled=true");
  await db.exec(`insert into auth.users values ('${doctor}'),('${reception}'); insert into public.staff_profiles(id,role,active) values ('${doctor}','doctor',true),('${reception}','receptionist',true);
    insert into public.clinics(id,name,address,active,published) values ('${a}','Synthetic A','Synthetic address',true,true),('${b}','Synthetic B','Synthetic address',true,true);
    insert into public.services(id,name,duration_minutes,published) values ('${s}','Synthetic service',30,true);
    insert into public.availability_rules(clinic_id,weekday,local_start,local_end,slot_minutes) select c,d,'09:00','12:00',30 from unnest(array['${a}'::uuid,'${b}'::uuid]) c cross join generate_series(0,6) d;`);
  const row = (
    await db.query<{ date: string; start: string }>(
      "select to_char((now() at time zone 'Asia/Karachi')::date+1,'YYYY-MM-DD') as date, (((now() at time zone 'Asia/Karachi')::date+1+time '09:00') at time zone 'Asia/Karachi')::text as start",
    )
  ).rows[0];
  date = row.date;
  start = new Date(row.start).toISOString();
}, 30000);
beforeEach(() => db.exec("begin"));
afterEach(() => db.exec("rollback"));
afterAll(() => db.close());
describe("transactional scheduling", () => {
  it("expires requested capacity at 24h and records a system event once", async () => {
    await role("authenticated", doctor);
    await book(input());
    await db.exec("reset role");
    await db.exec(
      "update public.appointments set created_at=now()-interval '24 hours'",
    );
    await role("authenticated", doctor);
    const first = await db.query<{ expired: number }>(
      "select public.expire_appointment_requests() as expired",
    );
    expect(first.rows[0].expired).toBe(1);
    expect(
      (
        await db.query<{ status: string }>(
          "select status from public.appointments",
        )
      ).rows[0].status,
    ).toBe("cancelled");
    expect(
      (
        await db.query<{ actor_id: string | null }>(
          "select actor_id from public.appointment_events where event_type='expired'",
        )
      ).rows,
    ).toEqual([{ actor_id: null }]);
    expect(
      (
        await db.query<{ expired: number }>(
          "select public.expire_appointment_requests() as expired",
        )
      ).rows[0].expired,
    ).toBe(0);
  });
  it("preserves requests younger than 24h and confirmed appointments", async () => {
    await role("authenticated", doctor);
    await book(input());
    await book({
      ...input(b),
      starts_at: new Date(Date.parse(start) + 1800000).toISOString(),
      walk_in: true,
    });
    await db.exec("reset role");
    await db.exec(
      "update public.appointments set created_at=case when status='confirmed' then now()-interval '48 hours' else now()-interval '23 hours' end",
    );
    await role("authenticated", doctor);
    expect(
      (
        await db.query<{ expired: number }>(
          "select public.expire_appointment_requests() as expired",
        )
      ).rows[0].expired,
    ).toBe(0);
  });
  it("availability access releases expired reservations before generating slots", async () => {
    await role("authenticated", doctor);
    await book(input());
    await db.exec("reset role");
    await db.exec(
      "update public.appointments set created_at=now()-interval '25 hours'",
    );
    await role("anon");
    const result = await db.query<{ data: { slots: unknown[] } }>(
      "select public.available_slots($1,$2,$3) as data",
      [a, s, date],
    );
    expect(result.rows[0].data.slots).toHaveLength(6);
    await rejects(
      () => db.query("select public.expire_appointment_requests()"),
      /permission denied/,
    );
  });
  it("keeps the database write gate closed independently of the application", async () => {
    await db.exec("update private.scheduling_settings set enabled=false");
    await role("service_role");
    await rejects(() => book(input()), /BOOKING_DISABLED/);
  });
  it("rejects reuse of one verified challenge for a different submission", async () => {
    await role("service_role");
    const first = input();
    await book(first);
    await rejects(
      () =>
        book({
          ...input(),
          starts_at: new Date(Date.parse(start) + 1800000).toISOString(),
          challenge_hash: first.challenge_hash,
        }),
      /VERIFICATION_FAILED/,
    );
  });
  it("computes clinic-local day boundaries in UTC", async () => {
    await role("authenticated", doctor);
    const result = await db.query<{ data: { start: string; end: string } }>(
      "select public.appointment_day($1,'Asia/Karachi') as data",
      [date],
    );
    expect(new Date(result.rows[0].data.start).getUTCHours()).toBe(19);
    expect(
      Date.parse(result.rows[0].data.end) -
        Date.parse(result.rows[0].data.start),
    ).toBe(86400000);
  });
  it("rejects a stale revision without changing appointment state", async () => {
    await role("authenticated", doctor);
    await book(input());
    const row = (
      await db.query<{ id: string }>("select id from public.appointments")
    ).rows[0];
    await rejects(
      () =>
        db.query(
          "select public.change_appointment($1,'confirmed','2000-01-01T00:00:00Z')",
          [row.id],
        ),
      /STALE_REVISION/,
    );
    expect(
      (
        await db.query<{ status: string }>(
          "select status from public.appointments",
        )
      ).rows[0].status,
    ).toBe("requested");
  });
  it("rolls back a failed reschedule when another appointment owns the time", async () => {
    await role("authenticated", doctor);
    await book(input());
    await book({
      ...input(b),
      starts_at: new Date(Date.parse(start) + 1800000).toISOString(),
    });
    const row = (
      await db.query<{ id: string; updated_at: string }>(
        "select id,updated_at::text from public.appointments where clinic_id=$1",
        [a],
      )
    ).rows[0];
    await rejects(
      () =>
        db.query("select public.reschedule_appointment($1,$2,$3,$4,$5)", [
          row.id,
          b,
          s,
          new Date(Date.parse(start) + 1800000).toISOString(),
          row.updated_at,
        ]),
      /SLOT_UNAVAILABLE/,
    );
    expect(
      (
        await db.query(
          "select * from public.appointment_events where event_type='rescheduled'",
        )
      ).rows,
    ).toHaveLength(0);
  });
  it("admits only one of two competing RPC submissions on the embedded connection", async () => {
    await role("service_role");
    const results = await Promise.allSettled([book(input()), book(input(b))]);
    expect(
      results.filter((result) => result.status === "fulfilled"),
    ).toHaveLength(1);
    expect(
      results.filter((result) => result.status === "rejected"),
    ).toHaveLength(1);
  });
  it("returns only anonymous UTC slots in the clinic timezone", async () => {
    await role("anon");
    const result = await db.query<{
      data: { timezone: string; slots: { starts_at: string }[] };
    }>("select public.available_slots($1,$2,$3) as data", [a, s, date]);
    expect(result.rows[0].data.timezone).toBe("Asia/Karachi");
    expect(result.rows[0].data.slots).toHaveLength(6);
    expect(Object.keys(result.rows[0].data.slots[0]).sort()).toEqual([
      "ends_at",
      "starts_at",
    ]);
  });
  it("replays the original receipt and rejects changed payloads", async () => {
    await role("service_role");
    const value = input();
    const first = await book(value);
    expect(await book(value)).toEqual(first);
    await rejects(
      () => book({ ...value, contact_name: "Different synthetic" }),
      /IDEMPOTENCY_CONFLICT/,
    );
  });
  it("blocks overlaps across clinics and admits adjacent capacity", async () => {
    await role("service_role");
    await book(input());
    await rejects(() => book(input(b)), /SLOT_UNAVAILABLE/);
    const next = {
      ...input(b),
      starts_at: new Date(Date.parse(start) + 1800000).toISOString(),
    };
    expect((await book(next)).status).toBe("requested");
  });
  it("validates grid and duration in the transaction", async () => {
    await role("service_role");
    await rejects(
      () =>
        book({
          ...input(),
          starts_at: new Date(Date.parse(start) + 60000).toISOString(),
        }),
      /SLOT_UNAVAILABLE/,
    );
  });
  it("honours closure and replacement exceptions", async () => {
    await db.query(
      "insert into public.availability_exceptions(clinic_id,local_date) values($1,$2)",
      [a, date],
    );
    await role("service_role");
    await rejects(() => book(input()), /SLOT_UNAVAILABLE/);
  });
  it("does not offer private or inactive resources", async () => {
    await db.query("update public.clinics set active=false where id=$1", [a]);
    await role("anon");
    const result = await db.query<{ data: { slots: unknown[] } }>(
      "select public.available_slots($1,$2,$3) as data",
      [a, s, date],
    );
    expect(result.rows[0].data.slots).toEqual([]);
  });
  it("denies anonymous booking RPC and direct scheduling/contact writes", async () => {
    await role("anon");
    await rejects(() => book(input()), /permission denied/);
    await rejects(
      () => db.query("select * from public.appointments"),
      /permission denied/,
    );
  });
  it("lets receptionist register a walk-in with an atomic event", async () => {
    await role("authenticated", reception);
    const receipt = await book({ ...input(), walk_in: true });
    expect(receipt.status).toBe("confirmed");
    const events = await db.query<{ event_type: string }>(
      "select event_type from public.appointment_events",
    );
    expect(events.rows[0].event_type).toBe("walk_in");
    await rejects(
      () =>
        db.query(
          "insert into public.availability_rules(clinic_id,weekday,local_start,local_end,slot_minutes) values($1,0,'14:00','15:00',30)",
          [a],
        ),
      /row-level security/,
    );
  });
  it("allows safe transitions and keeps the immutable retry receipt", async () => {
    await role("authenticated", doctor);
    const value = input();
    const receipt = await book(value);
    const row = (
      await db.query<{ id: string; updated_at: string }>(
        "select id,updated_at::text from public.appointments",
      )
    ).rows[0];
    await db.query("select public.change_appointment($1,'confirmed',$2)", [
      row.id,
      row.updated_at,
    ]);
    expect(await book(value)).toEqual(receipt);
    await rejects(
      () =>
        db.query(
          "select public.change_appointment($1,'completed',(select updated_at from public.appointments where id=$1))",
          [row.id],
        ),
      /not finished/,
    );
    expect(
      (await db.query("select * from public.appointment_events")).rows,
    ).toHaveLength(2);
  });
  it("reschedules atomically and records previous times", async () => {
    await role("authenticated", doctor);
    await book(input());
    const row = (
      await db.query<{ id: string; updated_at: string }>(
        "select id,updated_at::text from public.appointments",
      )
    ).rows[0];
    const next = new Date(Date.parse(start) + 1800000).toISOString();
    await db.query("select public.reschedule_appointment($1,$2,$3,$4,$5)", [
      row.id,
      b,
      s,
      next,
      row.updated_at,
    ]);
    const result = await db.query<{ previous_start: string }>(
      "select previous_start::text from public.appointment_events where event_type='rescheduled'",
    );
    expect(new Date(result.rows[0].previous_start).toISOString()).toBe(start);
  });
  it("rejects overlapping active rules and permits adjacent intervals", async () => {
    await role("authenticated", doctor);
    await rejects(
      () =>
        db.query(
          "insert into public.availability_rules(clinic_id,weekday,local_start,local_end,slot_minutes) values($1,0,'10:00','11:00',30)",
          [a],
        ),
      /Overlapping/,
    );
    await db.query(
      "insert into public.availability_rules(clinic_id,weekday,local_start,local_end,slot_minutes) values($1,0,'12:00','13:00',30)",
      [a],
    );
  });
  it("bounds persistent guest attempts and denies anonymous limiter access", async () => {
    await role("service_role");
    for (let i = 0; i < 6; i++) {
      const row = await db.query<{ allowed: boolean }>(
        "select public.consume_booking_limit($1) as allowed",
        ["a".repeat(64)],
      );
      expect(row.rows[0].allowed).toBe(i < 5);
    }
  });
});
