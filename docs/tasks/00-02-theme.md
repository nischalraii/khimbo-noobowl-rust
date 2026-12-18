# 00-02 Theme tokens and fonts

**Milestone 0** (Foundation) · **Phase** Foundation · **Pages** none · **Branch** `task/00-02-theme`

## Read first
- build-plan.md: Design system (Theme tokens table)
- spec/README.md: Design boards
- Design boards: AdminFoundations, SiteComponents, options/OptionF
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- Put every token from the build plan's token table into Tailwind v4 `@theme` in `resources/css/app.css`: orange #F48F27 / edge #C2600A, blue #466695 / edge #2F4A72, navy ink #16202F, cream #FFF7EE, chalkboard #1F2F4B with wood #8A5A35, staff card border #E8DCCD, input border #C9D3E3, success #2F8F5B, danger #B42318, chart cash #D9731A, chart QR #3567B0.
- Self-host Grandstander, Patrick Hand and Lexend as WOFF2 in `public/fonts/` with `font-display: swap`. Grandstander and Patrick Hand for guest pages, Lexend for staff pages.
- Cross-check every value against the inline styles in `AdminFoundations.dc.html` and `SiteComponents.dc.html`. If a board disagrees with the build plan, the board wins: note it in the PR.

## Rules that must hold
- Text contrast at least 4.5:1; use #C2600A, not #F48F27, for orange text on light grounds.

## Data
- None.

## Tests to add
- None (visual task); `npm run build` passes.

## Done when
- [ ] Tailwind classes like `bg-orange`, `text-ink`, `bg-cream`, `font-display` exist and render the right values on a scratch page.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
