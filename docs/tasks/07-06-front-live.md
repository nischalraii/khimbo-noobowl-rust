# 07-06 Live orders front screen (F1 ready list) and move table

**Milestone 7** (Orders and kitchen) · **Phase** 2 · **Pages** F1 (ready part), F3 (move) · **Branch** `task/07-06-front-live`

**Needs merged first:** 07-04

## Read first
- page-list.md: F1, F3
- prd.md: Front screen; Table staff actions
- Design boards: StaffFrontPhone, AdminOps
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- F1 `/staff/live`: the "Ready to serve" list of dishes marked Ready with table or takeaway name, live on the `front` channel with a sound. Accept and payment sections are placeholders until 10-03 and 11-03.
- F3: move a running order (its bill) to another free table; old table becomes free.
- Floor map tiles now show New order, Food ready and Bill unpaid states, and flag occupied tables whose bill is paid.

## Rules that must hold
- Moving is logged.

## Data
- Uses 07-01 tables.

## Tests to add
- Move to an occupied table refused; statuses derived correctly.

## Done when
- [ ] The kitchen marks a dish Ready and it shows on the front phone with a sound.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
