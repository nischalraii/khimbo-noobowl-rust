# 07-05 Sold-out switches (F9)

**Milestone 7** (Orders and kitchen) · **Phase** 2 · **Pages** F9 · **Branch** `task/07-05-sold-out`

**Needs merged first:** 07-02

## Read first
- page-list.md: F9
- prd.md: Menu management (Sold-out); Decisions (Sold-out)
- Design boards: AdminOps, AdminControls
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- F9 `/staff/sold-out`: quick on/off per dish and per variant, open to kitchen, front and admin. Live on staff screens; logged.

## Rules that must hold
- Already-placed orders are not changed.

## Data
- Uses dish/variant sold_out.

## Tests to add
- Kitchen role can toggle; change logged; new staff orders reject the item.

## Done when
- [ ] A cook marks Pork Momo sold out and front staff cannot add it.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
