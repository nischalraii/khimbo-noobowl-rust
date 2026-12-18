# 08-03 Billing (F7)

**Milestone 8** (Billing) · **Phase** 2 · **Pages** F7 · **Branch** `task/08-03-billing`

**Needs merged first:** 08-01, 07-06

## Read first
- page-list.md: F7
- prd.md: Billing, payments and receipts; Manual discounts
- Design boards: AdminBilling
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- F7 `/staff/bill/{order}`: bill lines, automatic discount, manual discount (percent or amount, line or whole bill, mark dish free), split (by dish, equally, custom), and take payment per part with cash, counter QR or both.
- Bill closes when fully paid; dine-in table can then be freed.
- All maths come from the Pricing service; React only displays.

## Rules that must hold
- Manual discounts need no approval but are logged with staff name.
- Stamp-card redemption uses "mark dish free".

## Data
- Uses 08-01 tables.

## Tests to add
- Paying more than the balance rejected; closed bill cannot take payments.

## Done when
- [ ] A table's bill is split three ways and each part is paid, one of them part cash and part QR.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
