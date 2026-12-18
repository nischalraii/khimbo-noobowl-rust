# 11-05 Feedback (C11) and feedback admin (A15)

**Milestone 11** (Online takeaway) · **Phase** 3 · **Pages** C11, A15 · **Branch** `task/11-05-feedback`

**Needs merged first:** 08-04

## Read first
- page-list.md: C11, A15
- prd.md: Customer feedback
- Design boards: SiteReceipt, PhoneTable, AdminPhone
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- `feedback` table. C11 on the receipt page: 1 to 5 stars and an optional comment, once per bill. A15 `/admin/feedback`: ratings and comments linked to the order.

## Rules that must hold
- Never shown publicly; admin only.

## Data
- feedback: bill_id, rating, comment

## Tests to add
- Second submission for the same bill rejected; rating outside 1-5 rejected.

## Done when
- [ ] A guest leaves 5 stars from the receipt and the owner sees it.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
