# Reference-led frontend

Current roadmap update: Phase 4 has since been authorized and implemented locally; `/book`, `/admin/appointments` and `/admin/availability` extend this theme. Appointment writes remain disabled pending setup/approval. See SCHEDULING.md and the latest status handoff. Earlier “Phase 4 paused” statements below describe the original frontend-only session, not the current code.

Owner authorized a separate frontend workstream after Phase 3, initially pausing Phase 4. The 12 sequential screenshots plus the final font/palette image are the visual direction. Git was initially deferred while the owner was away. On 2026-12-12 the owner explicitly requested committing the accumulated work before hosted migration; that hold is lifted and normal standing push authorization resumes. Earlier deferred-Git statements below are historical session evidence.

## Visual system

- Font direction: Britti Sans. No licensed webfont files were supplied. CSS uses an installed local Britti Sans when available, followed by Arial/Helvetica/system sans-serif. There is no remote font request, purchase or claim that Britti Sans is bundled. Add owner-approved licensed WOFF2 assets later and update the font-face declaration.
- Supplied palette: teal #36565F, blue-grey #5F8190, pale blue #E2F0F0, near-black #141414, charcoal #2B2B2B, slate #6B7C84. Derived pale/dark mixtures support borders and readable small text. Light text on the raw blue-grey gives only about 3.57:1 contrast, so text-bearing panels mix it with dark teal; unmodified blue remains decorative. Secondary text uses a darker derivative for legibility.
- Large typography, striped/fading hero, floating rounded navigation, large portrait region, rounded cards, line icons, inset footer, restrained hover states and generous spacing. Mobile layouts stack deliberately; carousels scroll within their own region rather than overflow the page. Reduced-motion preference suppresses smooth animation, including carousel button scrolling.
- Original local SVG medical illustration is used when no approved portrait is published. No stock doctor is presented as the real doctor, no remote image dependency is added, and screenshots are not republished as website assets. Published CMS photos replace the illustration automatically.

## Pages and connections

Public shell includes accessible mobile navigation, current-page state, skip link and footer. Routes: home, /about, /services, /blog, /contact, /faq, /privacy, existing /portfolio/:resource and /articles/:slug. A retry error state and styled not-found page handle failures. A public loading boundary was deliberately removed because streaming its fallback changed not-found HTTP responses to 200; correctness takes precedence over a skeleton screen.

Home follows the reference's major composition: hero, about, four navigation cards, services, consultation fees, contact/clinics, articles/publications, FAQ and consented reviews. Services and testimonials use keyboard-focusable, swipeable carousels when there is content to display. Publication cards replace speculative clinical case studies. No credentials, patient counts, years, ratings, prices, reviews, hours or medical claims are invented. CMS-empty states are deliberate; testimonial sections appear only for eligible published testimonials. Fees use actual integer PKR, including zero, rather than the reference's dollar plans.

All public data goes through existing server-only anonymous content repositories and RLS. Request-local React cache deduplicates repeated profile reads between shell/page; there is no persistent content cache. Public lists are bounded to 12 initial entries, with links to paginated archives for services/articles. Query strings are never rendered as trusted content: contact service context requires a match against published services in the current bounded list. It is a convenience hint only, not a booking or access credential. Unknown hints are ignored.

Staff interfaces now share the visual language: role-aware sidebar, overview cards, resource index, two-column content forms, image grid, sign-in/invitation screens and access-denied page. The existing protected layouts/pages and API role/Origin checks remain authoritative. CMS records still use full PUT/updated_at optimistic concurrency. No new mutation API, privileged browser client, secret, schema change or production dependency was introduced.

## Inputs and accessibility

CMS forms convert values through a typed helper and validate with the same Zod schemas before fetch; APIs independently validate again. Integer fields distinguish empty values from zero. Invalid dates become field validation failures rather than uncaught date exceptions. Email, telephone, URL, number and date controls use appropriate native input types. Invalid fields receive aria-invalid, associated error text and focus on client validation failure. Server-side errors remain safe messages and field names. File uploads check allowed MIME types and 1-byte–5-MiB size locally before the existing server signature/size checks. Passwords support an explicit show/hide control without changing invitation/session security.

Focus indicators, descriptive links, real buttons, semantic headings, status messages, keyboard FAQ details, native form constraints, horizontal carousel focus and reduced-motion handling are provided. This focused pass is not a full accessibility certification or production performance audit.

## Deferred intentionally

- Phase 4: availability, dates/slots, booking submission, appointment dashboard and scheduling actions. CTAs lead to real published contact details. No disabled imitation booking workflow or fake success screen.
- Phase 5: inquiry submission, newsletter collection and notifications. The reference's contact/newsletter forms are replaced with direct contact information and navigation; no sensitive data is collected through a dormant form.
- Owner input: licensed font files, approved professional photos, verified biography/credentials/services/fees/contact details and any real social destinations. No permission request is left waiting while the owner is away.
- Privacy page describes current behavior and explicitly states that the operating policy still needs approval before appointment launch. It is not represented as legal sign-off. Region/retention/privacy/backup gates remain.
- No deployment, merge, commit, push, billing change, paid dependency or later-phase API. Updated Worker build/size and deployed runtime acceptance remain release tasks; the earlier Phase 3 bundle measurement does not measure these new frontend changes.

## Focused validation

Use the existing credential-free isolated production build and offline browser wrapper documented in CMS.md. New tests cover four form conversion/validation cases and one mobile navigation/contact/FAQ flow. Existing small API adapter and browser regressions protect authorization, Origin, safe errors, public 404s and invitation behavior. Screenshot outputs are ignored local test artifacts, not repository assets. See PROJECT_STATUS for actual results; no live account creation, hosted data mutation, load test or exhaustive cross-browser run is required for this visual increment.

## Supporting-page extension

Owner subsequently requested the remaining useful screens in the same theme, specifically mentioning the dashboard and case studies. Added:

| Route                                | Purpose and boundary                                                                                   |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| /resources                           | Navigable resource hub for reading, locations, feedback and common questions                           |
| /case-studies                        | Designed educational-case landing with a truthful empty state; separately labelled related research    |
| /publications                        | Research library backed by published publications; bounded initial list links to the paginated archive |
| /publications/:id                    | Citation/source reading layout, anonymous RLS, UUID validation, real 404 for hidden/missing rows       |
| /services/:id                        | Full service description, actual duration/nullable PKR fee, contact CTA; no booking/payment            |
| /clinics                             | Clinic directory/directions with an archive link when more than 12 records exist                       |
| /testimonials                        | Consent/moderation-filtered feedback grid, no invented ratings, with archive pagination                |
| /admin                               | Richer doctor publishing dashboard, separate receptionist overview                                     |
| /admin/guide                         | Active-staff workflow guidance with role boundaries and deferred scheduling explained                  |
| /admin/content/:resource/:id/preview | Doctor-only saved-content review; existing authenticated GET API; no publication/mutation              |

The dashboard loads the newest five entries per content area through existing guarded APIs. Counts display that bounded number, with + when more exist; they are not claimed to be exact global totals. Recent additions are sorted by creation time across that bounded set. Raw publication flags are explicitly labelled as such because eligibility also depends on article dates, clinic activity, parent profiles and testimonial consent/moderation. Errors appear per area without substituting fake metrics. Receptionists do not mount the doctor overview or receive CMS navigation.

Case-study records/classification do not exist in the current schema. The page therefore does not fabricate cases or relabel publications as clinical cases. A separate case-study content model and approved publication workflow remain future scoped work; no clinical-record storage was added. Research detail pages provide the corresponding editorial reading design using actual supported content.

Footer/Explore links expose the added destinations, service cards now link to the service detail route, and saved editor rows link to staff preview. All new data reads are anonymous on public pages or current-doctor guarded on staff APIs. No migration, new API contract, live mutation, dependency, billing, deployment, commit or push was required. Four focused detail-boundary unit tests, two local browser smoke flows, typecheck/lint and production build validate this extension; see status for final results.
