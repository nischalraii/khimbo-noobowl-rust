# 11-03 Payment confirmation and expiry (F1)

**Milestone 11** (Online takeaway) · **Phase** 3 · **Pages** F1 (payments) · **Branch** `task/11-03-payment-confirm`

**Needs merged first:** 11-02

## Read first
- prd.md: Online takeaway; Front screen
- build-plan.md: Guards, hours and expiry
- Design boards: StaffFrontPhone, AdminOps
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- F1: payments waiting for confirmation with the screenshot (served through a staff-only route) and Confirm / Reject. Confirm sends the order to the kitchen labelled with its pickup time; Reject cancels it.
- Scheduler job every minute: online orders with no screenshot after the expiry minutes become Expired.

## Rules that must hold
- Confirm/reject logged. Expired orders never reach the kitchen.

## Data
- Uses payments, orders.

## Tests to add
- Expiry at 15 minutes; screenshot route refuses guests; confirm puts order on K1.

## Done when
- [ ] A takeaway order is paid, confirmed and reaches the kitchen.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
