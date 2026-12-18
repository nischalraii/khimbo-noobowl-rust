# 05-02 Phase 1 go-live: backups and cutover runbook

**Milestone 5** (Phase 1 launch) · **Phase** 1 · **Pages** none · **Branch** `task/05-02-go-live`

**Needs merged first:** 05-01, 00-05

## Read first
- build-plan.md: Hosting (Backups and outages)
- archius.md
- Design boards: none
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- Write `docs/ops/go-live.md`, a checklist for the owner: create `khimbo_rust` role and db; production `.env`; first deploy with `deploy/khimbo-deploy`; seed menu and admin; add `khimbo_rust` to the pg-backup loop; back up `/srv/khimbo/shared/storage` nightly with the same 14-day retention; test a restore; switch the Caddy `www.khimbonoobowl.com.np` block from the PHP app to `reverse_proxy 127.0.0.1:8010` with `/app/*` to 8081; reload; check; rollback steps (switch the Caddy block back).
- Add `deploy/storage-backup` script and timer files.

## Rules that must hold
- Nothing is changed on the server by the agent.

## Data
- None.

## Tests to add
- `bash -n` on scripts.

## Done when
- [ ] Following the runbook, www.khimbonoobowl.com.np serves the new app, and a restore test passes.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
