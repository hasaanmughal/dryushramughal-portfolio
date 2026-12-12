import { createClient } from "@supabase/supabase-js";
import { createServerClient, createChunks } from "@supabase/ssr";
import { randomUUID, randomBytes } from "node:crypto";

// Manual acceptance only; never run automatically in CI or against patient data.
// Creates isolated synthetic users, then deletes only IDs created in this run.
const created = new Set();
const checks = [];
let admin;
let stage = "configuration";
let failed = false;
const requireCheck = (condition, label) => {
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
  if (!["localhost", "127.0.0.1", "[::1]"].includes(new URL(origin).hostname))
    throw new Error("Local app origin required");
  const options = {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: { fetch: networkFetch },
  };
  admin = createClient(url, secret, options);
  stage = "local_app";
  const health = await networkFetch(origin + "/admin/login");
  if (health.status !== 200) throw new Error("Start the local app first");

  function jar() {
    const cookies = new Map();
    return {
      cookies,
      async request(path, method = "GET", body) {
        const response = await networkFetch(origin + path, {
          method,
          redirect: "manual",
          headers: {
            origin,
            "Content-Type": "application/json",
            cookie: [...cookies]
              .map(([name, value]) => `${name}=${value}`)
              .join("; "),
          },
          ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        });
        for (const header of response.headers.getSetCookie()) {
          const pair = header.split(";")[0];
          const separator = pair.indexOf("=");
          const name = pair.slice(0, separator),
            value = pair.slice(separator + 1);
          if (/max-age=0(?:;|$)/i.test(header)) cookies.delete(name);
          else cookies.set(name, value);
        }
        return response;
      },
    };
  }

  async function account(role, active) {
    stage = "synthetic_account_setup";
    const email = `staff-check-${randomUUID()}@example.invalid`;
    const password = randomBytes(32).toString("base64url");
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error || !data.user)
      throw new Error("Synthetic account creation failed");
    created.add(data.user.id);
    if (role) {
      const result = await admin
        .from("staff_profiles")
        .insert({ id: data.user.id, role, active });
      if (result.error) throw new Error("Synthetic role insertion failed");
    }
    return { id: data.user.id, email, password, http: jar() };
  }

  const doctor = await account("doctor", true);
  const receptionist = await account("receptionist", true);
  const inactive = await account("receptionist", false);
  const nonStaff = await account(null, false);

  for (const [fixture, expectedRole] of [
    [doctor, "doctor"],
    [receptionist, "receptionist"],
  ]) {
    stage = `${expectedRole}_login`;
    const response = await fixture.http.request("/api/v1/auth/login", "POST", {
      email: fixture.email,
      password: fixture.password,
    });
    requireCheck(response.status === 200, `${expectedRole}_login`);
    const result = await response.json();
    requireCheck(
      result.data?.role === expectedRole,
      `${expectedRole}_session_role`,
    );
    requireCheck(
      response.headers.get("cache-control")?.includes("no-store"),
      `${expectedRole}_no_store`,
    );
    requireCheck(
      response.headers.getSetCookie().every((value) => /httponly/i.test(value)),
      `${expectedRole}_httponly`,
    );
  }
  stage = "page_permissions";
  requireCheck(
    (await doctor.http.request("/admin/access")).status === 200,
    "doctor_area_allowed",
  );
  const forbidden = await receptionist.http.request("/admin/access");
  requireCheck(
    forbidden.status === 307 &&
      new URL(forbidden.headers.get("location"), origin).pathname ===
        "/admin/access-denied",
    "receptionist_doctor_area_denied",
  );

  for (const [fixture, label] of [
    [inactive, "inactive"],
    [nonStaff, "unprovisioned"],
  ]) {
    stage = `${label}_denial`;
    const response = await fixture.http.request("/api/v1/auth/login", "POST", {
      email: fixture.email,
      password: fixture.password,
    });
    requireCheck(response.status === 401, `${label}_login_denied`);
    requireCheck(
      (await fixture.http.request("/api/v1/admin/session")).status === 401,
      `${label}_no_app_session`,
    );
    // An otherwise-valid provider session still cannot pass the app's role guard.
    const client = createServerClient(url, key, {
      cookieOptions: { name: "doctor-staff-session" },
      cookies: {
        getAll: () =>
          [...fixture.http.cookies].map(([name, value]) => ({ name, value })),
        setAll: (changes) => {
          for (const { name, value } of changes) {
            if (value) fixture.http.cookies.set(name, value);
            else fixture.http.cookies.delete(name);
          }
        },
      },
      global: { fetch: networkFetch },
    });
    const signedIn = await client.auth.signInWithPassword({
      email: fixture.email,
      password: fixture.password,
    });
    if (signedIn.error) throw new Error("Provider fixture session failed");
    requireCheck(
      (await fixture.http.request("/api/v1/admin/session")).status === 403,
      `${label}_valid_provider_session_denied`,
    );
  }

  stage = "server_cookie_refresh";
  const client = createServerClient(url, key, {
    cookieOptions: { name: "doctor-staff-session" },
    cookies: {
      getAll: () =>
        [...receptionist.http.cookies].map(([name, value]) => ({
          name,
          value,
        })),
      setAll: (changes) => {
        for (const { name, value } of changes) {
          if (value) receptionist.http.cookies.set(name, value);
          else receptionist.http.cookies.delete(name);
        }
      },
    },
    global: { fetch: networkFetch },
  });
  const { data: sessionData, error: sessionError } =
    await client.auth.getSession();
  if (sessionError || !sessionData.session)
    throw new Error("Synthetic refresh session unavailable");
  // Force only the cookie expiry hint stale; never forge/sign a JWT or alter
  // provider lifetime. This exercises the real SSR automatic refresh path.
  const stale = {
    ...sessionData.session,
    expires_at: Math.floor(Date.now() / 1000) - 60,
  };
  receptionist.http.cookies.clear();
  for (const chunk of createChunks(
    "doctor-staff-session",
    "base64-" + Buffer.from(JSON.stringify(stale)).toString("base64url"),
  ))
    receptionist.http.cookies.set(chunk.name, chunk.value);
  const refreshed = await receptionist.http.request("/api/v1/admin/session");
  requireCheck(refreshed.status === 200, "stale_cookie_refresh_authorized");
  requireCheck(
    refreshed.headers
      .getSetCookie()
      .some((header) => header.startsWith("doctor-staff-session")),
    "refresh_cookies_persisted",
  );
  requireCheck(
    refreshed.headers.get("cache-control")?.includes("no-store"),
    "refresh_not_cacheable",
  );
  requireCheck(
    (await receptionist.http.request("/api/v1/admin/session")).status === 200,
    "refreshed_session_reused",
  );

  stage = "logout";
  requireCheck(
    (await receptionist.http.request("/api/v1/auth/logout", "POST")).status ===
      200,
    "logout_succeeded",
  );
  requireCheck(
    (await receptionist.http.request("/api/v1/admin/session")).status === 401,
    "logout_session_denied",
  );
} catch {
  failed = true;
  console.error(
    `Hosted staff acceptance stopped at ${stage}. No raw provider errors or credentials were printed.`,
  );
} finally {
  let cleanupFailures = 0;
  for (const id of created) {
    try {
      const { error } = await admin.auth.admin.deleteUser(id);
      if (error) cleanupFailures++;
    } catch {
      cleanupFailures++;
    }
  }
  console.log(
    JSON.stringify({
      checksPassed: checks,
      syntheticAccountsCreated: created.size,
      syntheticAccountsRemoved: created.size - cleanupFailures,
      cleanupComplete: cleanupFailures === 0,
    }),
  );
  if (failed || cleanupFailures) process.exitCode = 1;
}
