# 01-02 Admin shell and activity log service

**Milestone 1** (Staff sign-in, admin shell, settings) · **Phase** 1 · **Pages** admin layout (A pages shell) · **Branch** `task/01-02-admin-shell`

**Needs merged first:** 01-01

## Read first
- build-plan.md: App structure (Code layout); Data model (activity_logs)
- prd.md: Staff accounts and audit log
- Design boards: AdminLayout, AdminPhone
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- Admin layout: sidebar on tablet and desktop, bottom tabs on phone, signed-in name and logout.
- `activity_logs` table and `ActivityLog::record(staff, action, subject, details)` in `src/services/`. Later tasks call it; the browse page (A17) comes in 06-02.
- `HandleInertiaRequests` shares the signed-in staff member (name, role) with every page.

## Rules that must hold
- Log rows are never updated or deleted by the app.

## Data
- activity_logs: user_id, action, subject_type, subject_id, details (JSON), back_entered (bool), created_at

## Tests to add
- `ActivityLog::record` writes a row with the right user and details.

## Done when
- [ ] The admin sees the empty shell with working navigation on phone and desktop.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
