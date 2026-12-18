# 08-02 Discount rules admin (A10)

**Milestone 8** (Billing) · **Phase** 2 · **Pages** A10 · **Branch** `task/08-02-discount-rules`

**Needs merged first:** 08-01

## Read first
- page-list.md: A10
- prd.md: Scheduled discount rules
- Design boards: AdminManage, AdminTables
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- A10 `/admin/discounts`: list, add, edit, pause, delete rules (name, percent, days, optional time window, whole menu or chosen dishes). Logged.

## Rules that must hold
- Rules apply on every channel automatically.

## Data
- Uses 08-01 tables.

## Tests to add
- Validation: percent 1 to 100; end time after start time.

## Done when
- [ ] The owner pauses the Sunday rule and a Sunday order gets no discount.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
