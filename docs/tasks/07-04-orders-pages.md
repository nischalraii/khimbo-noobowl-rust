# 07-04 Today's orders (F5) and order detail (F6)

**Milestone 7** (Orders and kitchen) · **Phase** 2 · **Pages** F5, F6 · **Branch** `task/07-04-orders-pages`

**Needs merged first:** 07-03

## Read first
- page-list.md: F5, F6
- prd.md: Cancellations; Edge cases
- Design boards: AdminOps, StaffFrontPhone
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- F5 `/staff/orders`: open and recent orders, filters (dine-in, takeaway, state), search by number, takeaway pickups by time.
- F6 `/staff/orders/{number}`: items and their states; remove an item or cancel the order with an optional reason; mark served or picked up; mark not collected.

## Rules that must hold
- No refunds ever; a cancelled prepaid order stays paid.
- Every removal and cancel is logged with who, when, what and amount.

## Data
- Uses 07-01 tables.

## Tests to add
- Cancel after kitchen started is allowed and shows as cancelled on K1.

## Done when
- [ ] Front staff cancel one dish and the kitchen sees it struck out live.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
