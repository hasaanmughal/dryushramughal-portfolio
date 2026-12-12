# Staff authentication — Phase 2

A hosted project is configured by the owner. The owner reports successful doctor invitation acceptance, logout and password sign-in after the grant/token fixes below. Live synthetic role/session checks also passed on 2026-12-12. Patient data remains blocked until provider terms, region and privacy gates are approved.

## Live staff acceptance — 2026-12-12

`npm run test:auth:hosted -- --synthetic` is an explicitly invoked manual acceptance command, not a CI job. It requires the running local app and existing local public/service credentials. It creates four disposable confirmed Auth accounts with randomized credentials and example.invalid addresses, inserts synthetic doctor/receptionist/inactive roles as needed, and removes only the Auth IDs created in that run in finally. Their staff rows cascade through the existing FK. It sends no email, reads no patient rows, logs no account credentials/IDs and never modifies the owner's doctor account. No broad account-list deletion is used.

Observed result: 22 checks passed; four synthetic accounts created and all four removed. Active doctor and receptionist login/session roles, HttpOnly/private response headers, doctor-only page allowance/denial, inactive/unprovisioned rejection (including otherwise-valid provider sessions), automatic SSR cookie refresh, cookie persistence/reuse and logout denial were verified through the real local app and hosted Supabase.

The refresh test makes only the synthetic session-cookie expiry hint stale; it does not forge a JWT, change provider lifetimes or wait for natural JWT expiry. The real Proxy/SSR path refreshes and persists a provider-issued session. SDK getSession is used only to construct that controlled fixture, never to authorize; application guards continue to use getUser and current DB staff checks. Naturally expired JWTs, deployed Worker refresh behavior, abuse limits and expired invitation reuse remain separate acceptance items.

If a manual test fails, it prints only a fixed stage plus completed check labels and cleanup counts. Stop on rate limits rather than repeatedly running this test against the free project. If cleanupComplete is false, inspect only synthetic staff-check accounts with trusted operator tools; never delete the owner's account as part of recovery. This is not production readiness or privacy approval.

## Provisioning fix — 2026-12-12

The original schema relied on provider default service-role table grants. Read-only diagnostics found an unconfirmed account and valid admin Auth access, but staff_profiles returned a table-permission 403. No invitation file was saved. Staff row presence cannot be determined from a denied SELECT.

In SQL Editor run only migrations/202612120001_staff_provisioning.sql, then the updated verify.sql. It explicitly grants service_role schema usage plus SELECT/INSERT on staff_profiles; it does not grant staff-profile UPDATE/DELETE or change anonymous/authenticated policies. Keep existing Auth accounts and tables intact. After success, rerun npm run staff:invite for the intended account. If the provider rejects the existing pending account, stop and share only the sanitized stage message; do not delete accounts or silently change roles.

The operator script now preflights table access before generating a link and reports a fixed stage name on failure. It never prints raw provider errors, staff identities, credentials or links. Restricted invitation/backup directories are excluded from lint and formatting; their ACLs are unchanged.

Owner subsequently reports successful invitation generation. Acceptance initially failed because our token validator assumed 64 hex characters; it now accepts Supabase's actual 56-character SHA-224 hash. Reopen the complete original file link after this fix, because reloading the cleaned address bar loses the in-memory fragment. Use a password of 12–128 characters. The acceptance fix does not require rerunning SQL or regenerating the invitation; provider expiry/single-use checks still apply.

## Request and authorization flow

Staff login is server-side email/password authentication through the existing Supabase Auth SDK. There is no signup endpoint, client-side Supabase SDK or role-selection form. Every protected operation calls Auth getUser (an authoritative provider request) and reads the current staff_profiles row through the user's RLS-bound client. It checks user ID, known role and active=true. User metadata and cookie payloads are never used to assign roles. Doctor/receptionist roles come only from trusted provisioning.

Next Proxy refreshes sessions for /admin and /api/v1/admin before rendering, forwards refreshed cookies to Server Components and returns them to the browser. It is not an authorization boundary: protected layouts, each protected page and the session API check independently. Public login, invitation and denial pages are outside the protected route group. Provider/configuration failures lead to a safe unavailable login page or API 503; no dashboard fallback or mock-auth mode exists.

All authentication actions use JSON Route Handlers. Mutations require an Origin matching NEXT_PUBLIC_SITE_URL exactly and reject cross-site Sec-Fetch-Site values. They ignore client Host/X-Forwarded-Host for trust decisions. Read bodies are bounded to 8 KiB, even without Content-Length. Zod rejects unexpected fields, invalid email/token values and oversized passwords. Redirect destinations are fixed internal paths. Browser forms submit credentials in POST bodies only.

SDK session cookies are host-only, HttpOnly, SameSite=Lax, path=/ and Secure on HTTPS. Plain HTTP is allowed only for local development. They have an eight-hour browser-cookie lifetime renewed when the SDK writes a refreshed session; this is not a paid provider session-timeout feature or an absolute session limit. Auth never stores tokens in localStorage or returns them in JSON. All matched private pages and auth/API responses use no-store, no-referrer, noindex and frame-denial headers. Do not add public CDN caching for these routes.

Logout calls signOut with scope=local; other devices stay signed in. Failure responses clear local session cookies too, but provider-side revocation may need a retry. Invalid login/invitation attempts clear pending session cookies even if provider logout fails. Role deactivation is checked on every server request; direct database RLS also checks current active status. A previously issued access JWT can remain cryptographically valid until expiry, so incident response must deactivate the staff row as well as revoke provider sessions.

Supabase's persistent Auth rate limits apply; 429 is preserved with a safe retry response. No in-memory rate limiter is used. Hosted throttling and abuse behavior must be verified before exposing login. Guest Turnstile and bounded booking/inquiry abuse controls remain their later phases. Do not log passwords, Auth errors, request bodies, cookies or invitation fragments. Keep request-body logging disabled in hosting/proxy tooling.

## Local configuration

Copy .env.example to ignored .env.local and configure only the public Supabase URL/key and the exact site origin for runtime login. No service-role, Turnstile, Resend or email key is needed for staff login. The service-role client still explicitly requires its secret when invoked. A completely unconfigured placeholder remains runnable; staff access fails closed until configured. Never send secrets in chat.

Auth SDK queries use a narrow hand-maintained StaffDatabase projection for staff_profiles, plus Zod runtime validation. It is not a claim of generated full Supabase schema types. Generate the full SDK schema once a complete Supabase environment is available, before Phase 3 data access.

## Trusted operator: first staff invitation

1. After approved provisioning, apply all migrations. In Supabase Auth settings disable **Allow new users to sign up**; disable anonymous sign-ins and unused identity providers. Set the site URL to the exact approved origin. Do not expose the private schema. Verify a direct public signup attempt is rejected before accepting staff use.
2. Use an operator-controlled machine and ignored .env.local with NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SITE_URL and SUPABASE_SERVICE_ROLE_KEY. Do not deploy the operator script as an API or expose the service key to the browser.
3. Run `npm run staff:invite`. Enter the staff email and doctor/receptionist role locally. The script creates a provider invite using admin.generateLink (no email is sent) and inserts an active staff_profiles row using the returned Auth user ID. No signup trigger copies user metadata into roles.
4. The script restricts .staff-invites to the current OS principal (Windows ACL, or Unix directory 0700/file 0600). It writes a one-time invitation into an ignored UUID-named file and prints neither token nor email. Share the file's link privately with the intended recipient through an owner-controlled channel, then securely remove it. No agent automatically sends a message or email.
5. The link uses /admin/accept-invite#token_hash=... . The fragment stays out of HTTP requests and is removed from browser history on mount. The user chooses a 12–128 character password. The handler verifies an invite token with Supabase, checks the provisioned active role, then sets the password and returns a safe staff profile with session cookies.
6. Confirm both roles through real login, refresh and logout tests. Confirm inactive/unprovisioned accounts and receptionist doctor-only requests are denied. Do not use real patient data for these checks.

Provisioning spans Auth and PostgreSQL, so it is not one atomic transaction. A failed role insert leaves an Auth account without staff privileges; inspect and resolve it using the trusted dashboard before retrying. A token can be consumed before password update completes; if this happens, or for an already-confirmed user who forgot a password, use Supabase's trusted administrative user-management tools to set a new password and share it privately. There is no public recovery flow or automatic recovery email in this increment. Do not delete or overwrite an existing user's role blindly. No invitation-renewal behavior is assumed without hosted verification.

For deprovisioning, set staff_profiles.active=false using trusted operator access and revoke Auth sessions. Recheck application and direct RLS denial immediately. Avoid deleting role/audit history as a shortcut. Only trusted operators can grant/change roles; no self-service staff management endpoints exist.

## Verification and remaining acceptance

Automated tests use synthetic provider responses to exercise the actual request/session/route adapters, plus real embedded PostgreSQL for RLS. Browser smoke tests verify the login form, fail-closed unconfigured routes and fragment handling. These do not establish live credentials, Auth project configuration, provider email delivery, token single-use/expiry, actual JWT refresh or cross-device revocation behavior. Those remain manual/hosted acceptance gates; no provider requests were made by the invitation tool during development.

Sources reviewed 2026-12-11: [Supabase SSR clients](https://supabase.com/docs/guides/auth/server-side/creating-a-client), [SSR advanced guide](https://supabase.com/docs/guides/auth/server-side/advanced-guide), [admin.generateLink](https://supabase.com/docs/reference/javascript/auth-admin-generatelink), [Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits). Version-specific Next Proxy/cookies guides and installed SSR cookie adapter types were also reviewed locally.
