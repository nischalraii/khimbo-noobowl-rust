# 06-01 Staff accounts (A16)

**Milestone 6** (Staff and floor) · **Phase** 2 · **Pages** A16 · **Branch** `task/06-01-staff-accounts`

**Needs merged first:** 01-02

## Read first
- page-list.md: A16
- prd.md: Staff accounts and audit log
- Design boards: AdminTables, AdminPhone
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- A16 `/admin/staff`: list, add, edit role, reset password, disable/enable.

## Rules that must hold
- Disabling ends that user's sessions. Their past actions stay in the log. The last active admin cannot be disabled or demoted.

## Data
- Uses users.

## Tests to add
- Disable blocks login; last-admin guard; actions logged.

## Done when
- [ ] The owner creates a front and a kitchen account and each signs in to its own home.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
