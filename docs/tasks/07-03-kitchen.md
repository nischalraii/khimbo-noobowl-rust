# 07-03 Kitchen screen (K1)

**Milestone 7** (Orders and kitchen) · **Phase** 2 · **Pages** K1 · **Branch** `task/07-03-kitchen`

**Needs merged first:** 07-02

## Read first
- page-list.md: K1
- prd.md: Kitchen screen; Decisions (Alerts, Scheduled takeaway)
- build-plan.md: Live updates
- Design boards: StaffKitchen, AdminOps
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- K1 `/kitchen`: accepted orders only, oldest first, as tickets: order number, table or "Takeaway + pickup time", dishes, variants, add-ons, notes. Big Preparing and Ready buttons per dish. Removed or cancelled dishes clearly struck as cancelled. Later rounds appear as a new ticket labelled with the table.
- Live via the private `kitchen` channel; a sound on each new ticket; a "Tap to turn on sound" button at shift start.
- Front staff can view; only kitchen and admin press Preparing/Ready (per the permissions table).

## Rules that must hold
- Orders waiting for acceptance or payment never appear here.
- Back-entered orders never appear here.

## Data
- Uses 07-01 tables.

## Tests to add
- Channel auth: kitchen/front/admin allowed, guest refused.
- Waiting orders excluded from the kitchen query.

## Done when
- [ ] An order entered on a phone appears on the kitchen tablet within 2 seconds with a sound.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
