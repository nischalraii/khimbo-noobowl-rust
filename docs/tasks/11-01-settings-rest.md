# 11-01 Settings part 2 and pause switch (A18)

**Milestone 11** (Online takeaway) · **Phase** 3 · **Pages** A18 (rest) · **Branch** `task/11-01-settings-rest`

**Needs merged first:** 09-03, 10-02

## Read first
- page-list.md: A18
- prd.md: Settings table
- Design boards: AdminManage
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- A18 part 2: Pause online orders, QR guard "table must be occupied" (default on), QR guard "staff must accept" (default on), Fonepay merchant QR image upload, unpaid order expiry minutes (default 15).
- Site-wide notice bar when paused; the A1 switch becomes live.

## Rules that must hold
- Pause stops online takeaway only; table QR keeps working.
- Changes logged.

## Data
- settings

## Tests to add
- Pause blocks takeaway checkout but not table QR.

## Done when
- [ ] The owner pauses online orders and the notice shows on the site.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
