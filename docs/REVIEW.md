# Review checklist

Every pull request is reviewed against these 8 points, by the agent itself before pushing and by the reviewer before merge. A PR merges only when all 8 pass. Write the result in the PR as `1 pass`, `2 fail: <file:line, why>`, and so on.

| # | Check | Look at |
|---|---|---|
| 1 | **Scope.** Only the task's pages, tables and routes. Nothing from a later task. No drive-by refactors. | The task file |
| 2 | **Behaviour.** Every PRD rule the task names works, including the matching rows of the PRD's "Edge cases" table. | `docs/spec/prd.md` |
| 3 | **Routes, roles, phase.** Addresses match the page list; each route has the right role check (Admin / Front / Kitchen / guest); guests never need a login. | `page-list.md`, build plan "Permissions" |
| 4 | **Data.** Tables and columns match the build plan's data model; migrations are forward-only; money is integer rupees; order lines copy name and price at the time of ordering. | build plan "Data model" |
| 5 | **Logic placement and tests.** Rules live in `src/services/`; every rule has a unit test; every route group has a role test (allowed and forbidden). | build plan "Key business logic" |
| 6 | **Looks.** Colours, fonts, spacing and components match the named design boards; customer pages are built phone-first; touch targets at least 44 px; works with no dish photos. | `docs/spec/design/`, build plan "Design system" |
| 7 | **Security.** Role checks on every staff route and broadcast channel; CSRF on forms; login throttled; payment screenshots only on the private disk behind staff auth; no secrets, `.env` or personal data in the diff; user input validated. | PRD "Non-functional", build plan |
| 8 | **CI and hygiene.** CI green; no tests skipped, deleted or weakened; no `unwrap()` on user input; no `console.log` or `dbg!` left; `.env.example` updated if new settings were added. | GitHub Actions |

## Quick red flags
- Floats for money, or totals computed in React instead of the Pricing service.
- Discounts judged at payment time instead of `placed_at`.
- A QR or online order reaching the kitchen without passing its guard (accept / payment confirm).
- Time compared in UTC where the PRD means Nepal time.
- A staff page reachable by a guest, or a kitchen user reaching billing or admin.
