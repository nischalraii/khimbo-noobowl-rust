# 03-01 Public menu page (C2) and site layout

**Milestone 3** (Public menu) · **Phase** 1 · **Pages** C2, C12 (page not found, closed notice) · **Branch** `task/03-01-public-menu`

**Needs merged first:** 02-01, 00-03

## Read first
- page-list.md: C2, C12
- prd.md: Public website (Menu); Non-functional (Fast on mobile data, SEO)
- Design boards: SiteMenu, PhoneBrowse, SiteStates, PhoneStates
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- Customer site layout (awning header, footer, phone menu drawer) used by every guest page.
- C2 `/menu`: every visible category and dish with price or variant prices, add-ons, tags, optional photo and description. Sold-out dishes and variants stay visible, greyed, and cannot be ordered.
- Text-first layout that looks complete with no photos (brand placeholder).
- An Order button that links to takeaway ordering (disabled with a note until phase 3).
- C12 parts: 404 page and a "closed now" notice using the Hours service.

## Rules that must hold
- Server-rendered and fast: no WebSocket on public pages; images lazy-loaded and compressed.

## Data
- Read-only use of menu tables.

## Tests to add
- Hidden dish not shown; sold-out variant shown as unavailable; 404 page returns status 404.

## Done when
- [ ] The menu matches the printed menu on a phone and on desktop, and matches the SiteMenu and PhoneBrowse boards.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
