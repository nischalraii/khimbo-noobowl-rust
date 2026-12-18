# 06-02 Activity log page (A17)

**Milestone 6** (Staff and floor) · **Phase** 2 · **Pages** A17 · **Branch** `task/06-02-activity-log`

**Needs merged first:** 06-01

## Read first
- page-list.md: A17
- prd.md: Staff accounts and audit log
- Design boards: AdminPhone, AdminTables
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- A17 `/admin/log`: every logged action, newest first, filter by date range, staff member and action; paginated.

## Rules that must hold
- Read-only.

## Data
- Uses activity_logs.

## Tests to add
- Filters return the right rows; only admin.

## Done when
- [ ] The owner filters the log by one staff member and a date.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
