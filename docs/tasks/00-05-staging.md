# 00-05 Reverb smoke test, staging and deploy scaffolding

**Milestone 0** (Foundation) · **Phase** Foundation · **Pages** none · **Branch** `task/00-05-staging`

**Needs merged first:** 00-01

## Read first
- build-plan.md: Hosting (Services, Caddy, WebSocket caveat, Deployment)
- archius.md
- Design boards: none
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- Add a dev-only broadcast: a button on /dev/kit fires an event on a private test channel; a second browser tab shows it via `@laravel/echo-react`.
- Write `deploy/` files (not installed by the agent; the owner installs them): systemd units `khimbo-web`, `khimbo-queue`, `khimbo-reverb`, `khimbo-schedule.service` + `.timer` (every minute), all `User=khimbo`, `WorkingDirectory=/srv/khimbo/current`, `EnvironmentFile=/srv/khimbo/shared/.env`; a Caddy site file for `khimbo-staging.nischalrai.name.np` sending `/app/*` to 127.0.0.1:8081 and the rest to 127.0.0.1:8010; and `deploy/khimbo-deploy`, a bash script that downloads the newest GitHub release with a read-only token from `/srv/khimbo/shared/github-token`, checks the sha256, unpacks to `releases/<tag>`, links `storage` and `.env` from `shared/`, runs `./khimbo migrate --force`, switches the `current` symlink and restarts the three services; keeps the last 5 releases.
- Write `deploy/README.md`: one-time server setup steps (user, dirs, db role, env, units, tunnel hostname, Caddy file) and how to roll back (point `current` at the previous release and restart).

## Rules that must hold
- Reverb and the app bind to 127.0.0.1 only.
- `REVERB_APP_ALLOWED_ORIGINS` is the site's own https origin.

## Data
- None.

## Tests to add
- Run `bash -n deploy/khimbo-deploy` and `shellcheck` if available.

## Done when
- [ ] On staging, an event sent from one browser shows in another within 2 seconds, through the Cloudflare Tunnel.
- [ ] `deploy/khimbo-deploy` deploys a CI release on staging and a rollback works.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
