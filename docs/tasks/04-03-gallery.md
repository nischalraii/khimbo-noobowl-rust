# 04-03 Gallery (C9) and gallery manager (A7)

**Milestone 4** (Home and gallery) · **Phase** 1 · **Pages** C9, A7 · **Branch** `task/04-03-gallery`

**Needs merged first:** 03-01

## Read first
- page-list.md: C9, A7
- prd.md: Public website (Gallery)
- Design boards: SiteGallery, PhoneBrowse, AdminManage
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- `gallery_photos` table.
- A7 `/admin/gallery`: upload (WebP resize as in 02-03), caption, reorder, delete.
- C9 `/gallery`: photo grid with captions and a lightbox.

## Rules that must hold
- No albums, video or Instagram feed.

## Data
- gallery_photos: path, caption, position

## Tests to add
- Delete removes the file; order persists.

## Done when
- [ ] The owner uploads and orders photos; guests see them in the grid and lightbox.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
