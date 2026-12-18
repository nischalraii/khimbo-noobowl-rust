# 01-01 Staff users, roles and sign-in

**Milestone 1** (Staff sign-in, admin shell, settings) · **Phase** 1 · **Pages** S1 · **Branch** `task/01-01-staff-login`

**Needs merged first:** 00-01, 00-04

## Read first
- prd.md: Users and roles; Non-functional (Security)
- build-plan.md: Tech stack (Staff login, Roles), App structure (Permissions)
- Design boards: AdminLayout (sign-in card)
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- `users` table: name, username (unique), password hash, role (admin/front/kitchen), active.
- Session login at `/staff/login` by username with `#[auth(username)]`; throttle 5 attempts a minute; logout; sessions expire after 12 hours; disabled users cannot sign in.
- `RequireRole` middleware; route groups `/staff/*` (front, admin), `/kitchen` (kitchen, front, admin), `/admin/*` (admin). Each role lands on its own home after login: admin `/admin`, front `/staff/live`, kitchen `/kitchen` (placeholder pages for now).
- Seeder creates one admin from `SEED_ADMIN_USERNAME` / `SEED_ADMIN_PASSWORD` env vars; no default password in code.
- No public sign-up route.

## Rules that must hold
- Wrong password and unknown user give the same error message.

## Data
- users

## Tests to add
- Login success, wrong password, disabled user, throttle after 5 tries.
- Each role allowed/forbidden on /admin, /staff/live, /kitchen; guest redirected to /staff/login.

## Done when
- [ ] The owner signs in at /staff/login and lands on /admin; a kitchen user is refused /admin.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
