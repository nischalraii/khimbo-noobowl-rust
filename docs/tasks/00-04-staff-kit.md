# 00-04 Staff component kit

**Milestone 0** (Foundation) · **Phase** Foundation · **Pages** none (dev only) · **Branch** `task/00-04-staff-kit`

**Needs merged first:** 00-02

## Read first
- build-plan.md: Design system (Staff kit)
- Design boards: AdminControls, AdminStatus, AdminTables, AdminOps, AdminBilling
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- Build `resources/js/components/kit/`: buttons (primary, blue, secondary, ghost, danger, success; 44 px tall, 4 px darker bottom edge), inputs, selects, toggles, status badges for every order state and dish state in the PRD, data table with a phone card view, floor-map grid and table tile, kitchen ticket, bill and split editor shells, chart card, sidebar and bottom-tab shells, toasts, confirm dialog.
- Wrap the starter's Radix/shadcn primitives where they fit (dialog, dropdown, select).
- Add them to `/dev/kit` under a Staff section.

## Rules that must hold
- Badges cover: Waiting for acceptance, Waiting for payment, In kitchen, Ready, Served, Paid, Cancelled, Expired; dish New, Preparing, Ready, Served, Removed.

## Data
- None.

## Tests to add
- None beyond type checks.

## Done when
- [ ] /dev/kit shows the staff kit matching AdminControls, AdminStatus and AdminTables.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
