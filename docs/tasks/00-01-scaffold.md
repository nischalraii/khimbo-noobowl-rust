# 00-01 Scaffold the app and get CI green

**Milestone 0** (Foundation) · **Phase** Foundation · **Pages** none · **Branch** `task/00-01-scaffold`

## Read first
- build-plan.md: Summary, Tech stack, App structure
- archius.md
- AGENTS.md: Laravel Rust quick reference
- Design boards: none
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- Run `laravel new khimbo --rust` and move the generated app to the repo root (keep `docs/`, `AGENTS.md`, `knowledge.md`, `.github/`). Merge the generated `.gitignore` with the existing one.
- Pin the Laravel Rust version: commit `Cargo.lock` and note the version in `README.md`.
- Enable the `reverb` feature. Set `[profile.dev] debug = 0` in `Cargo.toml` to keep builds light on the laptop.
- Use PostgreSQL (`database-postgres` feature) for dev and production, SQLite for tests. Write `.env.example` with placeholders only, including `SERVER_PORT=8010` and `REVERB_SERVER_PORT=8081`.
- Set the app timezone for display to `Asia/Kathmandu`; keep stored timestamps in UTC.
- Make sure the binary is named `khimbo` (CI packages `target/release/khimbo`).
- Write `README.md`: what the app is, dev setup on archius (`CARGO_BUILD_JOBS=1`, `khimbo_dev` database), commands, where the spec lives.
- Add a `/up` health route returning 200.
- Check what the front-end type-check script is called (`npm run check` or `npm run types:check`) and make CI and AGENTS.md use that name.

## Rules that must hold
- No feature code yet.

## Data
- None beyond what the starter creates.

## Tests to add
- `cargo test` runs the starter tests plus one test that `/up` returns 200.

## Done when
- [ ] CI is green on the PR: types, build, fmt, clippy, tests, release build.
- [ ] `laravel dev` runs on archius against `khimbo_dev` and `/up` answers 200.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
