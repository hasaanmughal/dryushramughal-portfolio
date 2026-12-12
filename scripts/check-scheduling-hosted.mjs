import { createClient } from "@supabase/supabase-js";
import assert from "node:assert/strict";

// Permission probes only: no staff sign-in, record creation, activation or public slot call.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key)
  throw new Error("Configure the public Supabase URL/key locally.");
const client = createClient(url, key, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});
const id = "00000000-0000-4000-8000-000000000999",
  revision = "2000-01-01T00:00:00Z";
let checks = 0;
for (const [name, args] of [
  ["book_appointment", { p_input: {} }],
  ["expire_appointment_requests", {}],
  [
    "change_appointment",
    { p_id: id, p_status: "confirmed", p_revision: revision },
  ],
  [
    "reschedule_appointment",
    {
      p_id: id,
      p_clinic: id,
      p_service: id,
      p_start: revision,
      p_revision: revision,
    },
  ],
]) {
  const result = await client.rpc(name, args);
  assert.ok(
    [401, 403].includes(result.status),
    `Anonymous RPC denial failed for ${name}; status=${result.status}`,
  );
  assert.equal(
    result.error?.code,
    "42501",
    `Unexpected permission result for ${name}`,
  );
  checks++;
  console.log("PASS anonymous RPC denied: " + name);
}
for (const table of [
  "appointments",
  "appointment_events",
  "availability_rules",
]) {
  const result = await client.from(table).select("id").limit(0);
  assert.ok(
    [401, 403].includes(result.status),
    `Anonymous private-table denial failed for ${table}; status=${result.status}`,
  );
  assert.equal(
    result.error?.code,
    "42501",
    `Unexpected permission result for ${table}`,
  );
  checks++;
  console.log("PASS anonymous private table denied: " + table);
}
console.log(
  JSON.stringify({
    checks,
    recordsCreated: 0,
    bookingActivated: false,
    secretsPrinted: false,
  }),
);
