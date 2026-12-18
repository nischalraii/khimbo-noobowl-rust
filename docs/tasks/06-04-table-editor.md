# 06-04 Table editor (A8)

**Milestone 6** (Staff and floor) · **Phase** 2 · **Pages** A8 · **Branch** `task/06-04-table-editor`

**Needs merged first:** 06-03

## Read first
- page-list.md: A8
- prd.md: Table management (Admin actions)
- Design boards: AdminOps (edit mode)
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- A8 `/admin/tables`: add, rename, delete and move tables on the grid; grow the grid (columns and rows stored in settings).

## Rules that must hold
- Cannot delete a table with an open bill. Two tables cannot share a cell.

## Data
- Uses floor_tables, settings.

## Tests to add
- Cell collision rejected; delete blocked with open bill (test after 07-01, mark as todo test until then).

## Done when
- [ ] The owner moves T3 and adds a table; the floor map shows it.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
