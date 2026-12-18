# 07-01 Orders schema and Orders service

**Milestone 7** (Orders and kitchen) · **Phase** 2 · **Pages** none · **Branch** `task/07-01-orders-core`

**Needs merged first:** 02-01, 06-03

## Read first
- prd.md: Ordering flows; Order lifecycle (Order states, Dish states); Cancellations
- build-plan.md: Data model (Orders group); Order and dish states table; Guards (order numbers)
- Design boards: none
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- Migrations: bills, orders, order_items, order_item_addons as in the build plan.
- `Orders` service: place, accept, reject, mark item preparing/ready/served, remove item, cancel order, move to another table, mark served/picked up, mark not collected. Each transition is ONE function that checks the role, writes the change, records the activity log and fires a broadcast event, inside one DB transaction.
- Order numbers: a letter plus a counter that resets daily in Kathmandu time (A1..A99, then B1).
- A table has at most one open bill; a new order for that table joins it.
- Order lines copy dish name, variant name and prices (and add-on names and prices) at placement.
- Order becomes Ready automatically when every non-removed item is Ready.

## Rules that must hold
- Staff-entered orders start In kitchen (skip Accept).
- type (dine_in/takeaway) and channel (staff/qr/online/back_entry) are separate columns.

## Data
- bills, orders, order_items, order_item_addons

## Tests to add
- Every row of the build plan's state table as a test, including invalid transitions rejected.
- Order number rollover A99 -> B1 and daily reset at Kathmandu midnight.
- Price snapshot unaffected by a later menu price change.

## Done when
- [ ] All state tests pass; no UI yet.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
