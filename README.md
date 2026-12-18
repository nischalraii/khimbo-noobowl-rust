# Khimbo Noobowl

Website and in-cafe system for Khimbo Noobowl ("Slurp. Smile. Repeat."): public site, staff ordering, kitchen screen, billing and owner admin. Built with **Laravel Rust** (beta 0.x) + Inertia, React, TypeScript, Tailwind, PostgreSQL and Reverb. Runs on the home server `archius` behind a Cloudflare Tunnel.

The app itself is not scaffolded yet: start with task 00-01.

## Where things are
- `docs/tasks/INDEX.md`: the build, split into 43 tasks across 12 milestones and 3 phases. One task = one branch = one PR.
- `docs/spec/`: PRD, page list, build plan, hosting overrides (`archius.md`) and all design boards.
- `AGENTS.md` (also `knowledge.md`): rules for coding agents.
- `docs/REVIEW.md`: the 8-point checklist every PR is judged by.
- `.github/workflows/ci.yml`: fmt, clippy, tests, front-end build, release build; publishes a release from `main` for the server to pull.

## Working a task
```bash
git switch main && git pull
git switch -c task/00-01-scaffold
# ask your agent: "Do docs/tasks/00-01-scaffold.md. Follow AGENTS.md."
# then: "Review this branch against docs/REVIEW.md and fix what fails."
git push -u origin task/00-01-scaffold   # open a PR, wait for CI, merge
```
