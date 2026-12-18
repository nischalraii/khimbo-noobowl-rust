# 10-01 Table QR codes (A9)

**Milestone 10** (Table QR ordering) · **Phase** 3 · **Pages** A9 · **Branch** `task/10-01-table-qr`

**Needs merged first:** 06-04

## Read first
- page-list.md: A9
- build-plan.md: Guards (qr_token)
- Design boards: AdminTableQR
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- A9 `/admin/tables/qr`: download or print each table's QR (SVG), and an A4 sheet of all tables. The QR opens `/t/{qr_token}`.
- Regenerate a table's token (old printed QR stops working). Logged.

## Rules that must hold
- Tokens are random; URLs cannot be guessed from the table number.

## Data
- floor_tables.qr_token

## Tests to add
- Regenerate invalidates the old URL.

## Done when
- [ ] The owner prints the A4 sheet and each QR opens the right table page.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
