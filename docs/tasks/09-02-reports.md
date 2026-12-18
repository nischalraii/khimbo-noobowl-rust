# 09-02 Sales report (A13) and best/worst sellers (A14)

**Milestone 9** (Reports) · **Phase** 2 · **Pages** A13, A14 · **Branch** `task/09-02-reports`

**Needs merged first:** 09-01

## Read first
- page-list.md: A13, A14
- prd.md: Reports
- Design boards: AdminLayout, AdminPhone
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- A13 `/admin/reports/sales`: totals for today or a date range, split Cash vs QR/online (mixed payments split by amount), with a chart (cash #D9731A, QR #3567B0). Includes back-entered orders.
- A14 `/admin/reports/dishes`: dishes ranked by quantity sold for a date range, best and worst.

## Rules that must hold
- Admin only. Days are Kathmandu calendar days. No export.

## Data
- Read-only.

## Tests to add
- A mixed payment counts in both buckets by amount; cancelled orders excluded; day boundary at Kathmandu midnight.

## Done when
- [ ] The owner sees today's cash vs QR totals and best and worst sellers.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
