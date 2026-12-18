# 02-02 Categories (A4) and dish list (A2)

**Milestone 2** (Menu management) · **Phase** 1 · **Pages** A2, A4 · **Branch** `task/02-02-menu-admin-lists`

**Needs merged first:** 02-01, 01-02

## Read first
- page-list.md: A2, A4
- prd.md: Menu management
- Design boards: AdminManage, AdminTables
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- A4 `/admin/menu/categories`: add, rename, drag to reorder, hide.
- A2 `/admin/menu`: dishes grouped by category, drag to reorder, hide toggle, sold-out toggle, price at a glance (variant price range).
- Log sold-out and hide changes.

## Rules that must hold
- Hidden categories and dishes never show on the public site.

## Data
- Uses 02-01 tables.

## Tests to add
- Reorder persists positions; only admin can open these pages.

## Done when
- [ ] The owner reorders categories and dishes and hides one; the order sticks after reload.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
