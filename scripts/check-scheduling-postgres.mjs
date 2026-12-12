import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdir, mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { resolve, join, relative, isAbsolute } from "node:path";
import { createServer } from "node:net";
import assert from "node:assert/strict";
import { syntheticProviderSql } from "./lib/test-database.mjs";

if (!process.argv.includes("--synthetic"))
  throw new Error(
    "Pass --synthetic to run an isolated local PostgreSQL check.",
  );
const bin = process.env.PG_BIN || "C:/Program Files/PostgreSQL/18/bin";
const executable = (name) =>
  join(bin, name + (process.platform === "win32" ? ".exe" : ""));
const root = resolve(".open-next/local-postgres");
await mkdir(root, { recursive: true });
const directory = await mkdtemp(join(root, "synthetic-"));
const server = createServer();
await new Promise((done, reject) => {
  server.once("error", reject);
  server.listen(0, "127.0.0.1", done);
});
const port = server.address().port;
await new Promise((done) => server.close(done));
const environment = { ...process.env, PGAPPNAME: "synthetic-scheduling-check" };
for (const key of ["PGPASSWORD", "PGSERVICE", "PGSERVICEFILE", "PGOPTIONS"])
  delete environment[key];
function command(name, args, input = "") {
  return new Promise((done, reject) => {
    const child = spawn(executable(name), args, {
      windowsHide: true,
      env: environment,
      stdio:
        name === "pg_ctl"
          ? ["pipe", "ignore", "ignore"]
          : ["pipe", "pipe", "pipe"],
    });
    let stdout = "",
      stderr = "";
    child.stdout?.on("data", (chunk) => (stdout += chunk));
    child.stderr?.on("data", (chunk) => (stderr += chunk));
    child.on("error", reject);
    child.on("close", (code) => done({ code, stdout, stderr }));
    child.stdin.on("error", () => {});
    child.stdin.end(input);
  });
}
async function sql(text, allowFailure = false) {
  const result = await command(
    "psql",
    [
      "-X",
      "-qAt",
      "-w",
      "-h",
      "127.0.0.1",
      "-p",
      String(port),
      "-U",
      "postgres",
      "-d",
      "postgres",
      "-v",
      "ON_ERROR_STOP=1",
    ],
    text,
  );
  if (result.code && !allowFailure)
    throw new Error(
      "Synthetic SQL check failed: " + result.stderr.slice(0, 400),
    );
  return result;
}
const literal = (value) => "'" + String(value).replaceAll("'", "''") + "'";
const a = "00000000-0000-4000-8000-000000000010",
  b = "00000000-0000-4000-8000-000000000011",
  service = "00000000-0000-4000-8000-000000000020",
  doctor = "00000000-0000-4000-8000-000000000100";
const json = (result) =>
  JSON.parse(
    result.stdout
      .trim()
      .split(/\r?\n/)
      .findLast((line) => line.startsWith("{")),
  );
let checks = 0,
  started = false,
  stopped = false;
const check = (label, condition) => {
  assert.ok(condition, label);
  checks++;
  console.log("PASS " + label);
};
try {
  let result = await command("initdb", [
    "-D",
    directory,
    "-U",
    "postgres",
    "--auth-local=trust",
    "--auth-host=trust",
    "--no-locale",
    "--encoding=UTF8",
  ]);
  assert.equal(result.code, 0, "Local initdb failed");
  result = await command("pg_ctl", [
    "-D",
    directory,
    "-l",
    join(directory, "server.log"),
    "-o",
    `-h 127.0.0.1 -p ${port}`,
    "-w",
    "start",
  ]);
  if (result.code !== 0) {
    // This owned, empty cluster has no credentials or application records yet.
    const log = await readFile(join(directory, "server.log"), "utf8").catch(
      () => "No local startup log was written.",
    );
    throw new Error(`Local PostgreSQL start failed: ${log}`);
  }
  started = true;
  await sql(syntheticProviderSql);
  for (const file of (await readdir("supabase/migrations"))
    .filter((name) => name.endsWith(".sql"))
    .sort())
    await sql(await readFile(join("supabase/migrations", file), "utf8"));
  await sql(`update private.scheduling_settings set enabled=true;
    insert into auth.users values('${doctor}');insert into public.staff_profiles(id,role,active) values('${doctor}','doctor',true);
    insert into public.clinics(id,name,address,published,active) values('${a}','Synthetic A','Synthetic location',true,true),('${b}','Synthetic B','Synthetic location',true,true);
    insert into public.services(id,name,duration_minutes,published) values('${service}','Synthetic service',30,true);
    insert into public.availability_rules(clinic_id,weekday,local_start,local_end,slot_minutes) select c,d,'09:00','12:00',30 from unnest(array['${a}'::uuid,'${b}'::uuid]) c cross join generate_series(0,6)d;`);
  const time = JSON.parse(
    (
      await sql(
        "select json_build_object('time',(((now() at time zone 'Asia/Karachi')::date+1+time '09:00') at time zone 'Asia/Karachi')); ",
      )
    ).stdout.trim(),
  ).time;
  const make = (clinic = a, key = randomUUID(), when = time) => ({
    clinic_id: clinic,
    service_id: service,
    starts_at: when,
    contact_name: "Synthetic concurrency contact",
    contact_phone: "00000000000",
    contact_email: "synthetic@example.com",
    idempotency_key: key,
    walk_in: false,
    challenge_hash: randomUUID().replaceAll("-", "").repeat(2),
    email_verification_id: key,
    verification_email_hash: "c".repeat(64),
    email_proof_hash: "d".repeat(64),
  });
  const guest = (value, hold = false) =>
    `begin; insert into private.booking_email_verifications(id,email_hash,code_hash,proof_hash) values(${literal(value.email_verification_id)},'${"c".repeat(64)}','${"e".repeat(64)}','${"d".repeat(64)}') on conflict do nothing; set local role service_role; set local "request.jwt.claim.role"='service_role';select public.book_appointment(${literal(JSON.stringify(value))}::jsonb);${hold ? "select pg_sleep(0.4);" : ""}commit;`;
  const staff = (body) =>
    `begin;set local role authenticated;set local "request.jwt.claim.sub"='${doctor}';${body}commit;`;
  const reset = () =>
    sql(
      "truncate public.appointment_events,public.appointments,private.booking_receipts,private.booking_challenges;",
    );
  let competing = await Promise.all([
    sql(guest(make(a), true), true),
    sql(guest(make(b)), true),
  ]);
  check(
    "independent cross-clinic collision admits exactly one",
    competing.filter((item) => item.code === 0).length === 1 &&
      competing.some((item) => item.stderr.includes("SLOT_UNAVAILABLE")),
  );
  check(
    "collision creates one appointment/event",
    (
      await sql("select count(*) from public.appointment_events;")
    ).stdout.trim() === "1",
  );
  await reset();
  const same = make();
  competing = await Promise.all([
    sql(guest(same, true), true),
    sql(guest(same), true),
  ]);
  check(
    "concurrent identical retry returns one immutable receipt",
    competing.every((item) => item.code === 0) &&
      JSON.stringify(json(competing[0])) === JSON.stringify(json(competing[1])),
  );
  check(
    "identical retries create one event",
    (
      await sql("select count(*) from public.appointment_events;")
    ).stdout.trim() === "1",
  );
  await reset();
  const changed = make();
  competing = await Promise.all([
    sql(guest(changed, true), true),
    sql(guest({ ...changed, clinic_id: b }), true),
  ]);
  check(
    "changed payload with a concurrent shared key conflicts",
    competing.filter((item) => item.code === 0).length === 1 &&
      competing.some((item) => item.stderr.includes("IDEMPOTENCY_CONFLICT")),
  );
  await reset();
  await sql(guest(make()));
  let current = JSON.parse(
    (
      await sql(
        "select json_build_object('id',id,'revision',updated_at) from public.appointments;",
      )
    ).stdout.trim(),
  );
  competing = await Promise.all([
    sql(
      staff(
        `select public.change_appointment('${current.id}','confirmed','${current.revision}');select pg_sleep(0.4);`,
      ),
      true,
    ),
    sql(
      staff(
        `select public.change_appointment('${current.id}','rejected','${current.revision}');`,
      ),
      true,
    ),
  ]);
  check(
    "concurrent staff changes enforce one revision",
    competing.filter((item) => item.code === 0).length === 1 &&
      competing.some((item) => item.stderr.includes("STALE_REVISION")),
  );
  await reset();
  await sql(guest(make()));
  current = JSON.parse(
    (
      await sql(
        "select json_build_object('id',id,'revision',updated_at) from public.appointments;",
      )
    ).stdout.trim(),
  );
  const next = new Date(Date.parse(time) + 1800000).toISOString();
  competing = await Promise.all([
    sql(
      staff(
        `select public.reschedule_appointment('${current.id}','${b}','${service}','${next}','${current.revision}');select pg_sleep(0.4);`,
      ),
      true,
    ),
    sql(guest(make(b, randomUUID(), next)), true),
  ]);
  check(
    "reschedule versus new booking admits one owner of the target",
    competing.filter((item) => item.code === 0).length === 1 &&
      competing.some((item) => item.stderr.includes("SLOT_UNAVAILABLE")),
  );
  check(
    "no active overlap survives concurrent operations",
    (
      await sql(
        "select count(*) from public.appointments a join public.appointments b on a.id<b.id and a.status in ('requested','confirmed') and b.status in ('requested','confirmed') and tstzrange(a.starts_at,a.ends_at,'[)') && tstzrange(b.starts_at,b.ends_at,'[)');",
      )
    ).stdout.trim() === "0",
  );
  const daylight = await sql(
    "select extract(epoch from (('2026-03-09'::date::timestamp at time zone 'America/New_York')-('2026-03-08'::date::timestamp at time zone 'America/New_York')))/3600;select extract(epoch from (('2026-11-02'::date::timestamp at time zone 'America/New_York')-('2026-11-01'::date::timestamp at time zone 'America/New_York')))/3600;",
  );
  check(
    "real PostgreSQL timezone rules span 23/25-hour DST days",
    daylight.stdout.trim().split(/\r?\n/).map(Number).join(",") === "23,25",
  );
  console.log(
    JSON.stringify({
      checks,
      independentConnections: true,
      hostedProjectTouched: false,
    }),
  );
} finally {
  if (started) {
    const result = await command("pg_ctl", [
      "-D",
      directory,
      "-w",
      "stop",
      "-m",
      "fast",
    ]);
    stopped = result.code === 0;
  } else {
    const status = await command("pg_ctl", ["-D", directory, "status"]);
    stopped = status.code === 3;
  }
  const childPath = relative(root, directory);
  if (
    stopped &&
    childPath &&
    !childPath.startsWith("..") &&
    !isAbsolute(childPath)
  )
    await rm(directory, { recursive: true, force: true });
  console.log(
    JSON.stringify({
      localServerStopped: stopped,
      syntheticDirectoryRemoved: stopped,
    }),
  );
}
