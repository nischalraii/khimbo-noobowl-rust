# 10-02 Table QR ordering (C7, C3, C4)

**Milestone 10** (Table QR ordering) · **Phase** 3 · **Pages** C7, C3, C4 · **Branch** `task/10-02-qr-ordering`

**Needs merged first:** 10-01, 08-01

## Read first
- page-list.md: C3, C4, C7
- prd.md: Dine-in by table QR; Edge cases (QR rows)
- build-plan.md: Guards
- Design boards: SiteTable, SiteDish, SiteMenu, PhoneTable, PhoneOrder
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- C7 `/t/{token}`: the ordering screen with the table preset; C3 dish options pop-up (variant, add-ons, quantity, note); C4 cart with automatic discount and total from the Pricing service; submit shows the order number and summary.
- Guard 1: if "table must be occupied" is on and the table is free, show "Please ask our staff to seat you" and block ordering.
- Guard 2: if "staff must accept" is on, the order waits in Waiting for acceptance.
- Later rounds join the same running bill; the page lists what is already on the bill.

## Rules that must hold
- No login, name or phone for dine-in.
- Server re-checks sold-out and guards on submit.
- Rate-limit submissions per table token.

## Data
- Uses order tables; guard settings from 11-01 (default both on; add the two settings here if 11-01 is not merged).

## Tests to add
- Blocked when table free and guard on; waits for accept when guard on; goes to kitchen when guard off; second round joins the bill.

## Done when
- [ ] A guest orders from a table QR on a phone and the order waits for staff.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
