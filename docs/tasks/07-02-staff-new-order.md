# 07-02 Staff new order (F4)

**Milestone 7** (Orders and kitchen) · **Phase** 2 · **Pages** F4, F3 (add order) · **Branch** `task/07-02-staff-new-order`

**Needs merged first:** 07-01

## Read first
- page-list.md: F4
- prd.md: Staff-entered orders
- Design boards: AdminOps, StaffFrontPhone
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- F4 `/staff/orders/new`: choose dine-in table or takeaway (name, optional phone, optional pickup time); add dishes with variant, add-ons, quantity and note; submit. Goes straight to the kitchen.
- "Add order" on the F3 table sheet opens F4 with the table preset; F3 shows the running order by round.

## Rules that must hold
- Sold-out dishes and variants cannot be added (server re-checks).
- Takeaway payment can be now or at pickup (billing comes in 08).

## Data
- Uses 07-01 tables.

## Tests to add
- Placing an order creates In-kitchen order with correct snapshot prices; sold-out rejected server-side.

## Done when
- [ ] Front staff enter a dine-in and a takeaway order from a phone.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
