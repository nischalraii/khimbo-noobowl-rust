# 00-03 Guest component set and /dev/kit page

**Milestone 0** (Foundation) · **Phase** Foundation · **Pages** none (dev only) · **Branch** `task/00-03-guest-kit`

**Needs merged first:** 00-02

## Read first
- build-plan.md: Design system (Guest components)
- Design boards: SiteComponents, SiteHome, SiteMenu, PhoneBrowse
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- Build `resources/js/components/site/`: striped scalloped awning header, footer, chunky button (56 px tall, radius 16, 6 px darker bottom edge), outlined card (3 px ink outline, radius 20), category chip, dish row with brand-coloured no-photo placeholder, variant/add-on picker, notice bar, specials chalkboard, star rating, receipt card. Cart panel, phone drawer and gallery lightbox can be shells here and finished in their tasks.
- Add a `/dev/kit` page showing every component in its states. Only reachable when `APP_ENV` is local or staging; 404 in production.

## Rules that must hold
- Phone-first: each component works at 360 px wide.
- Real `<button>`/`<a>`/`<label>` elements; touch targets at least 44 px.

## Data
- None.

## Tests to add
- A test that `/dev/kit` returns 404 when `APP_ENV=production`.

## Done when
- [ ] /dev/kit shows the guest components side by side with the SiteComponents board and they match.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
