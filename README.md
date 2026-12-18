# Khimbo Noobowl

Website and in-cafe system for Khimbo Noobowl ("Slurp. Smile. Repeat."): public site, staff ordering, kitchen screen, billing and owner admin. Built with **Laravel Rust** (beta, pinned to **0.4.0** in `Cargo.lock`) + Inertia, React, TypeScript, Tailwind, PostgreSQL and Reverb. Runs on the home server `archius` behind a Cloudflare Tunnel.

## Develop on archius

Requirements: Rust 1.99+, Node 22.18+ (or 24.11+), a C compiler, and PostgreSQL with a `khimbo_dev` database.

```bash
cp .env.example .env        # then fill in APP_KEY and the database password
cargo run -- key:generate   # writes APP_KEY if you have not set one
createdb -O khimbo_rust khimbo_dev
export CARGO_BUILD_JOBS=1   # Celeron N3060, 3.7 GiB RAM: one compile job at a time
npm ci
laravel dev                 # server, queue and Vite together
```

`laravel dev` serves the app on `http://127.0.0.1:8010` (see `SERVER_PORT`); the `/up` health route answers 200. Reverb listens on `127.0.0.1:8081` (`REVERB_SERVER_PORT`). Do not open ports on the router; production sits behind Caddy and a Cloudflare Tunnel.

Dev and production use PostgreSQL (`database-postgres`); tests use SQLite (`database-sqlite`). Stored timestamps are UTC; display times use `Asia/Kathmandu` (`APP_TIMEZONE`, read as `Display` in `src/config/services.rs`).

## Commands

```bash
cargo fmt                                   # format Rust
cargo clippy --all-targets -- -D warnings   # lint Rust
cargo test                                  # tests (always SQLite, see src/testing.rs)
npm run types:check                         # TypeScript type check
npm run check                               # front-end lint and format check
npm run build                               # build front-end assets
laravel migrate                             # run migrations
laravel db:seed                             # seed the database
laravel route:list                          # list routes
```

`cargo test` always uses SQLite at `storage/app/testing.sqlite` (plus numbered copies per test thread), whatever `.env` says: `src/testing.rs` overrides `DB_CONNECTION` and `DATABASE_URL`, so your PostgreSQL `.env` is never touched by tests. Release builds (`cargo build --release` after `npm run build`) produce `target/release/khimbo`; the binary also runs `migrate --force`, `queue:work`, `schedule:run` and `reverb:start`.

## Where things are

- `docs/spec/`: PRD, page list, build plan, hosting overrides (`archius.md`) and all design boards.
- `docs/tasks/INDEX.md`: the build, split into tasks across 12 milestones and 3 phases. One task = one branch = one PR.
- `docs/REVIEW.md`: the 8-point checklist every PR is judged by.
- `AGENTS.md` (also `knowledge.md`): rules for coding agents.
- `.github/workflows/ci.yml`: fmt, clippy, tests, front-end build, release build; publishes a release from `main` for the server to pull.

## Working a task

```bash
git switch main && git pull
git switch -c task/<task id>-<short-name>
# ask your agent: "Do docs/tasks/<task file>. Follow AGENTS.md."
# then: "Review this branch against docs/REVIEW.md and fix what fails."
git push -u origin task/<task id>-<short-name>   # open a PR, wait for CI, merge
```
