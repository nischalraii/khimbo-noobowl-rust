# AGENTS.md: rules for any coding agent (Freebuff, Claude, others)

This repo is the Khimbo Noobowl cafe website: one **Laravel Rust** app (Laravel's Rust framework, beta 0.x) with Inertia + React + TypeScript + Tailwind, PostgreSQL, Reverb for live updates. It replaces the current PHP site at khimbonoobowl.com.np.

## Read before you write code
1. `docs/tasks/INDEX.md`: find the task you were given, then read its file in `docs/tasks/`.
2. Only the spec sections the task file names:
   - `docs/spec/prd.md`: what the app must do. **The PRD wins on behaviour.**
   - `docs/spec/page-list.md`: every page with its code (C1, F2, A3...), address, phase.
   - `docs/spec/build-plan.md`: stack, code layout, data model, business logic, milestones.
   - `docs/spec/design/*.dc.html`: the design boards (HTML). **The design wins on looks.** Map in `docs/spec/README.md`.
   - `docs/spec/archius.md`: hosting overrides for the home server. **It wins over the build plan on hosting.**
3. `docs/REVIEW.md`: the checklist your work is judged by.

## Hard rules
- One task per branch: `task/<task id>-<short-name>`, for example `task/02-03-dish-editor`. Never commit to `main`.
- Do only what the task file lists. Anything else you notice goes under "Follow-ups" in the PR description, not into the code.
- Never read, create, print or commit `.env`, keys, passwords or tokens. Only `.env.example` with placeholder values.
- Never delete, skip or weaken an existing test to make CI pass.
- Never change files under `docs/spec/`. If the spec looks wrong or two documents disagree, stop and write the question in the PR description.
- Never edit `.github/workflows/` or `deploy/` unless the task says so.
- Money is whole rupees in integer columns (`i64`). No floats for money, anywhere.
- All times are stored in UTC and judged in `Asia/Kathmandu` (discounts, opening hours, reports).
- Every write action the PRD calls "logged" goes through `ActivityLog::record(staff, action, subject, details)`.
- Business rules live in `src/services/` (Pricing, Orders, Hours), never inside handlers or React pages.
- Check `docs/spec/archius.md` before choosing ports, hostnames or file paths.
- No new dependency (crate or npm package) without a one-line reason in the PR description.
- Never bump the Laravel Rust version in `Cargo.lock` unless the task says so.
- Before using a Laravel Rust API, check its docs page (https://laravel.com/rust/docs). Do not invent APIs from Laravel PHP.
- Stop after opening the PR. Do not start the next task.

## Before every push
1. `cargo fmt` and `cargo clippy --all-targets -- -D warnings` are clean.
2. `cargo test` passes. Add tests for every rule the task lists.
3. `npm run types:check` and `npm run build` pass (also `npm run check` for front-end lint and format).
4. Review your own diff against `docs/REVIEW.md` and fix what fails.
5. On the home server (Celeron, 3.7 GiB RAM) build with `CARGO_BUILD_JOBS=1`, keep `[profile.dev] debug = 0` in `Cargo.toml`, and prefer `cargo check` and `cargo test` over release builds. CI does the release build.

## Look and feel (Storybook kitchen)
- Guest buttons: 56 px tall, radius 16, 6 px darker bottom edge. Guest cards: 3 px ink outline, radius 20.
- Staff buttons: 44 px tall, 4 px darker bottom edge.
- Colours and fonts: see task 00-02 and `docs/spec/build-plan.md` "Design system". Match the boards; do not invent a new style.
- Must look good with NO dish photos (brand-coloured placeholders).

## Pull request description
Use `.github/pull_request_template.md`: task id, what changed, the task's "Done when" items as a checklist, how you tested it, open questions, follow-ups.

## Laravel Rust quick reference (0.x, checked 2026-12-18)
- New app: `laravel new khimbo --rust`. Requires Rust 1.99+, Node 22.18+ or 24.11+, a C compiler.
- Dev: `laravel dev` (server, queue, Vite together). `laravel migrate`, `laravel make:migration <name>`, `laravel db:seed`, `laravel route:list`, `laravel reverb:start`.
- Layout: `src/app.rs` (configure), `src/routes/web.rs`, `src/routes/channels.rs`, `src/http/handlers/`, `src/http/middleware/`, `src/models/` (`#[model]`), `src/jobs/`, `src/events/`, `src/console/`, `database/migrations/`, `database/seeders/`, `resources/js/pages/`, `tests/`.
- Handlers return `inertia::render("Area/Page", props! { ... })`.
- Inputs: `#[laravel::input(fills = Model)]` with `#[validate(...)]` or an `authorize` function, or the build fails.
- Tests: `#[laravel::test]` async fns taking `app: Application`; run with `cargo test`.
- Release: `npm run build` then `cargo build --release`; the binary runs `migrate --force`, `queue:work`, `schedule:run`, `reverb:start`.
If the framework's real API differs from this summary, follow the framework and note it in the PR.
