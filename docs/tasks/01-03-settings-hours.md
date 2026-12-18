# 01-03 Settings: cafe details and opening hours (A18, part 1)

**Milestone 1** (Staff sign-in, admin shell, settings) · **Phase** 1 · **Pages** A18 (cafe details, hours) · **Branch** `task/01-03-settings-hours`

**Needs merged first:** 01-02

## Read first
- prd.md: Settings table; Public website (Opening hours)
- build-plan.md: Data model (settings); Guards, hours and expiry
- Design boards: AdminManage (Settings)
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- `settings` key/value (JSON) table with typed accessors.
- A18 page, part 1: cafe name, logo upload, PAN, address, phone, email, Instagram, TikTok, Facebook; opening hours per day of week (default 11:00 to 20:00 every day, a day can be closed).
- `Hours` service: `is_open_now()`, `today_hours()`, all in Asia/Kathmandu.
- Share cafe details and open/closed state with every page through `HandleInertiaRequests`.
- Every settings change goes through `ActivityLog::record`.

## Rules that must hold
- The other A18 settings (pause, QR guards, Fonepay QR, expiry) come in 11-01.

## Data
- settings

## Tests to add
- Hours: open at 11:00, closed at 20:00 sharp, closed day, Kathmandu offset (+05:45) handled.

## Done when
- [ ] The owner edits cafe details and hours, and the change is in the activity log.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
