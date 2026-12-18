# 09-01 Order history (A11) and back-entry (A12)

**Milestone 9** (Reports) · **Phase** 2 · **Pages** A11, A12 · **Branch** `task/09-01-history-backentry`

**Needs merged first:** 08-03

## Read first
- page-list.md: A11, A12
- prd.md: Staff-entered orders (Back-entered paper orders)
- Design boards: AdminTables, AdminPhone, AdminBilling
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- A11 `/admin/orders`: every order by date range, type, state and staff, including cancelled, expired and back-entered; opens order detail.
- A12 `/admin/orders/back-enter`: enter a paper order with its original date and time, items and payment method(s). Saved as Paid/Closed, channel back_entry, never shown in the kitchen, logged as back-entered.

## Rules that must hold
- `placed_at` is the typed original time, so discounts and reports use it.

## Data
- Uses order tables.

## Tests to add
- Back-entered Sunday order gets the Sunday discount; it never appears on K1.

## Done when
- [ ] The owner back-enters yesterday's paper orders and they show in history.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
