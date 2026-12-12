# Published educational case studies

Owner explicitly confirmed public publication permission for all 27 photos (including patient consent where required) and removal of identifying details on 2026-12-12. This supersedes the earlier local-draft-only publication state for this exact approved collection, not future images or clinical-record hosting.

## Implemented

- Public /case-studies displays Obturator (6), Splint (6), Case (7), Case 2 (8) in their original group/photo order.
- Four homepage preview cards link to the relevant gallery.
- Lazy-loaded thumbnails open a native modal viewer with full image, previous/next controls, arrow keys and Escape. Native dialog handles focus containment/return. No slideshow/autoplay.
- Descriptions are empty: no diagnoses, clinical interpretation, treatments or outcomes have been invented.
- Approved copied assets live at public/images/case-studies/<slug>/photo-NN.jpeg. The original import HTML, source names and unapproved local files stay ignored/outside public assets. Approved images are publicly downloadable; this is not private storage.

## Editing later

Edit src/features/content/case-studies.ts. Each record has slug, title, description and ordered image URLs. Add only the owner's supplied educational descriptions; React escapes text. This collection is source-managed, separate from Supabase research publications and CMS clinical records. No database migration, patient upload API or extra infrastructure is introduced. Removing a published image requires removing its public asset/reference and following hosting cache removal procedures; a Git history entry alone is not private storage.

Any future additions need their own publication/consent/identifying-detail review. The previous opt-in loopback loader and guarded /api/local-case-studies route remain available for private review but are no longer used by the public page; production guards are retained. Follow the existing 127.0.0.1:4312 development opt-in only for private drafts. No new clinical drafts should go directly into public/.
