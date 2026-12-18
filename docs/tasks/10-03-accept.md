# 10-03 Accept QR orders on the front screen (F1)

**Milestone 10** (Table QR ordering) · **Phase** 3 · **Pages** F1 (accept) · **Branch** `task/10-03-accept`

**Needs merged first:** 10-02, 07-06

## Read first
- page-list.md: F1
- prd.md: Front screen; Edge cases (prank, wrong table)
- Design boards: StaffFrontPhone, AdminOps
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- F1: incoming QR orders with a sound; Accept sends to the kitchen; Reject cancels with optional reason; move to the right table if the guest scanned the wrong one.

## Rules that must hold
- Accept/reject logged.

## Data
- Uses order tables.

## Tests to add
- Accept moves to In kitchen and appears on K1; reject never reaches K1.

## Done when
- [ ] Front staff accept a QR order and the kitchen gets it within seconds.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
