# Spec folder

Copies of the source documents, exported 2026-12-18. Do not edit them; ask in a PR if something looks wrong.

| File | What | Wins on |
|---|---|---|
| `prd.md` | Product requirements, edge cases, confirmed decisions | Behaviour |
| `page-list.md` | All 41 pages with codes, addresses, phase | Page codes and addresses |
| `build-plan.md` | Stack, code layout, data model, business logic, milestones | Architecture |
| `archius.md` | Hosting overrides for the home server | Ports, hostnames, deploy |
| `design/*.dc.html` | Design boards (HTML with inline styles) | Looks |

## Design boards

The chosen visual style is **Storybook kitchen** (`design/options/OptionF.dc.html`). The other files in `design/options/` are rejected alternatives: ignore them.
Each board is a self-contained HTML file. Open it in a browser, or read its inline styles for exact colours, sizes and spacing. `design/canvas.json` lists every board with its title.

| Page codes | Boards |
|---|---|
| Theme, tokens, fonts | `AdminFoundations`, `SiteComponents` |
| Guest components | `SiteComponents` |
| Staff kit: buttons, inputs, toggles | `AdminControls` |
| Staff kit: badges, alerts, modals, nav | `AdminStatus` |
| Staff kit: data tables | `AdminTables` |
| C1 Home, C2 Menu, C9 Gallery | `SiteHome`, `SiteMenu`, `SiteGallery` (desktop); `PhoneBrowse` (phone) |
| C3 Dish options, C4 Cart | `SiteDish`, `SiteMenu`; `PhoneOrder` |
| C5 Checkout, C6 Order placed | `SiteCheckout`, `SiteOrderPlaced`; `PhoneOrder` |
| C7 Table QR order | `SiteTable`; `PhoneTable` |
| C8 Dine-in pay online | `SitePayOnline`; `PhoneTable` |
| C10 Receipt, C11 Feedback | `SiteReceipt`; `PhoneTable` |
| C12 Notices and errors | `SiteStates`; `PhoneStates` |
| S1 Staff sign-in, admin shell, A1 dashboard, A13/A14 reports | `AdminLayout`; phone: `AdminPhone` |
| F1 Live orders, F2 Floor map, F3 Table detail, F4 New order, F5/F6 Orders, F9 Sold-out | `AdminOps`; phone: `StaffFrontPhone` |
| K1 Kitchen | `StaffKitchen` (tablet and phone), `AdminOps` |
| F7 Billing, F8 Paid + receipt QR, A12 Back-entry | `AdminBilling` |
| A2-A7 Menu, categories, combos, homepage, gallery, A10 Discounts, A18 Settings | `AdminManage` |
| A8 Table editor | `AdminOps` (floor map, edit mode) |
| A9 Table QR codes | `AdminTableQR` |
| A11 History, A15 Feedback, A16 Staff, A17 Activity log | `AdminTables`; phone: `AdminPhone` |

If a page's board is not obvious, search the boards for the page's title (`grep -il "Discount rules" docs/spec/design/*.html`).

## Handoff bundle
`handoff-khimbo-freebuff.tar.gz` (Dec 2026) had the same PRD, build plan, page list and design boards as this folder, plus 12 coarser milestone briefs. Those briefs are replaced by `docs/tasks/`; their extra details (component sizes, no-new-dependency rule, `debug = 0`) are merged into `AGENTS.md` and the task files.
