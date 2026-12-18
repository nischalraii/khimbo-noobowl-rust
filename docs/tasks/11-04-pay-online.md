# 11-04 Dine-in pay online (C8)

**Milestone 11** (Online takeaway) · **Phase** 3 · **Pages** C8 · **Branch** `task/11-04-pay-online`

**Needs merged first:** 11-03

## Read first
- page-list.md: C8
- prd.md: Payment methods; Edge cases (paid online then orders more)
- Design boards: SitePayOnline, PhoneTable
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- C8 `/t/{token}/pay`: shows the unpaid balance, the Fonepay QR and a screenshot upload; staff confirm it in F1 like takeaway payments; confirmed amounts are deducted at the counter.

## Rules that must hold
- Optional for the guest.

## Data
- payments (qr_online)

## Tests to add
- Balance after confirmation is correct; a new round after paying adds only the new amount.

## Done when
- [ ] A guest pays the balance online and the counter shows nothing left to collect.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
