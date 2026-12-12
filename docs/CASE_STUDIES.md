# Image-only case-study drafts

The supplied root index.html contains four groups and 27 relative image references, matching the existing ignored .case-study-drafts collection: Obturator (6), Splint (6), Case (7), Case 2 (8). Original image order is preserved. Descriptions remain unset; no diagnoses, treatments, outcomes or patient details have been inferred.

The integrated /case-studies page displays these only in an explicitly enabled development preview. Images and the import HTML remain outside public/ and are excluded from Git and Vercel uploads. Do not move clinical draft files into public/ or the professional-assets public bucket. Neither the code commit nor a successful local preview grants public publication clearance.

## Local preview

From the project directory in PowerShell:

```powershell
$env:LOCAL_CASE_STUDY_DRAFTS = (Resolve-Path -LiteralPath '.case-study-drafts').Path
$env:APP_BUILD_DIR = '.next-validation'
npm.cmd run dev -- --webpack --hostname 127.0.0.1 --port 4312
```

Open http://127.0.0.1:4312/case-studies. If that port already has this preview running, use the existing process rather than starting another. Do not expose this development server through a tunnel or bind it to a network interface. The draft loader requires development mode, an absolute configured directory, the exact loopback Host and same-origin/no cross-site fetch context. In production the loader returns nothing and the image endpoint returns 404. Responses use private no-store headers and same-origin resource policy.

The server reads .case-study-drafts/manifest.json. Each record contains slug, title, images and optional description. Add owner-supplied descriptions there later, leaving filenames/order intact; never include patient identifiers or invented clinical interpretations. These local files are intentionally not available to a future checkout unless privately transferred through an approved process. The root HTML is a review import, not a Next.js public entry point, and its original relative references work only with the matching private folders.

Before public case studies are introduced, record consent/publication permission, review every image for identifying information and metadata, and approve the educational description and appropriate storage/access design. Current application constraints prohibit clinical-record hosting. Reassess scope explicitly rather than removing the preview guards. Existing public research publications remain a separate CMS resource.
