# 06-03 Floor map (F2) and table detail (F3)

**Milestone 6** (Staff and floor) · **Phase** 2 · **Pages** F2, F3 · **Branch** `task/06-03-floor-map`

**Needs merged first:** 06-01, 00-05

## Read first
- page-list.md: F2, F3
- prd.md: Table management and floor map (Starting layout)
- build-plan.md: Data model (floor_tables)
- Design boards: AdminOps, StaffFrontPhone
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- `floor_tables` table seeded with the PRD layout: 6 columns a to f by 7 rows 1 to 7, a1 bottom-left. T1 a1, T2 a3, T3 a5, T4 d3, T5 f1, T6 f3, T7 c5, T8 d5, T9 e5, T10 f5, Outside 1 d7, Outside 2 f7.
- F2 `/staff/tables`: the grid with each tile's status (Free, Occupied; New order, Food ready and Bill unpaid get wired in later tasks).
- F3 sheet `/staff/tables/{table}`: mark occupied or free. The running order, add order and move parts arrive in 07-02 and 07-06.
- Broadcast table status changes on the private `tables` channel so other staff screens update live.

## Rules that must hold
- Row 7 is drawn at the top, row 1 at the bottom.
- Marking occupied/free is logged.

## Data
- floor_tables: name, cell, area (inside/outside), qr_token (random, unique), status

## Tests to add
- Seeder positions; occupy/free toggles; front and admin allowed, kitchen forbidden.

## Done when
- [ ] 12 tables on the 6 by 7 grid; marking a table occupied on one phone shows on another within seconds.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
