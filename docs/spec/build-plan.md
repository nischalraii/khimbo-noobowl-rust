# Khimbo Noobowl build plan (Laravel + React)

Dec 18, 2026 · @Nischal Rai

## Summary

Build the site as one [Laravel Rust](https://laravel.com/rust) app (Laravel’s Rust framework, created with `laravel new khimbo --rust`), with Inertia + React + TypeScript + Tailwind for every screen, Reverb for live updates and PostgreSQL for data. It ships in the PRD’s three phases: public website, then in-cafe operations, then guest self-ordering. Laravel Rust is still in beta (0.x), so the plan pins one version and upgrades on purpose.

One codebase serves all four areas: the customer site, the front-staff screens, the kitchen screen and the owner’s admin panel. Each area is a set of React pages behind its own route group and role check.

**Reference files** (copies kept in the project files):

| Reference | Live link | Project file |
| --- | --- | --- |
| PRD | [Khimbo Noobowl website PRD](https://claude.ai/artifact/8Wxnzx9HpAxgA9Bt6FqiPj) | prd/Khimbo Noobowl website PRD.pdf and .md |
| Page list (41 pages, phases, routes) | [Khimbo Noobowl website page list](https://claude.ai/artifact/R51Cg2xXzaSrP35FS31sJN) | pages/Khimbo Noobowl website page list.md |
| Design canvas (Storybook kitchen) | [Design canvas](https://claude.ai/artifact/D4kWMZg8XZisMYhyzpAb8j) | design/khimbo-canvas-source.tar.gz |

Where this plan and those files differ, the PRD wins on behaviour and the canvas wins on looks.

## Tech stack

A new Laravel Rust app already brings most of what the PRD needs: Inertia with React, TypeScript, Tailwind and Vite Plus, session login, validation, queues, scheduling, file storage, broadcasting over Reverb, and compile-time checked models on PostgreSQL. Checked against the [Laravel Rust docs](https://laravel.com/rust/docs) on 18 Dec 2026.

| Layer | Choice | Notes |
| --- | --- | --- |
| Framework | [Laravel Rust](https://laravel.com/rust/docs/installation) 0.x on Rust 1.99+ (Tokio + Axum), `--rust` install | Beta: pin the version in `Cargo.lock`, read the upgrade guide before each bump |
| Screens | Inertia + React + TypeScript + Tailwind (from the new app) | Pages live in `resources/js/pages`, handlers in `src/http/handlers` |
| Database | PostgreSQL via the default `database-postgres` feature; SQLite for tests | Column names and queries checked at compile time |
| Staff login | Session guard with `#[auth(username)]` so staff sign in by username; `throttle(Limit::per_minute(5))` on attempts | Login and logout routes are written by us; no public sign-up |
| Roles | `role` column on `User` (admin, front, kitchen) checked in policies and route middleware | Laravel Rust has no built-in roles; this matches its docs |
| Real-time | [Broadcasting](https://laravel.com/rust/docs/broadcasting) on Reverb with private channels, `@laravel/echo-react` on the client, Inertia live props | Front, kitchen and floor map update within seconds |
| Background work | Database queue + scheduler (`schedule:run` every minute) | Expire unpaid takeaway, image resize, nightly backup |
| Files | Public disk for dish, slide and gallery photos; private disk for payment screenshots | Images resized and saved as WebP with the Rust `image` crate |
| QR codes | Rust `qrcode` crate rendering SVG | Table QR sheet and receipt QR, no outside service |
| Tests | Laravel Rust testing helpers with `refresh_database`; Playwright smoke tests for the order flows | Price and bill maths covered by unit tests |

**Beta risks and how the plan handles them**

- Breaking changes before 1.0: lock the version, keep a test suite on pricing and order flow, upgrade only between phases.
- The docs label the built-in Reverb server as for local development; on one home server with a handful of staff screens it should be enough, and it is tested first in milestone 0 with a drop-in fallback (see Hosting).
- Fewer ready-made packages than Laravel PHP: image resizing, QR codes and backups use plain Rust crates and server scripts instead of Laravel packages.

## App structure, routes and roles

One app serves four areas, each a route group in `src/routes/web.rs` with its own React layout and access check. Routes follow the page list; page codes (C1, F2, A3…) refer to it.

| Area | Route prefix | Who | Layout | Pages |
| --- | --- | --- | --- | --- |
| Customer site | `/`, `/menu`, `/gallery`, `/order`, `/t/{table}`, `/r/{code}` | Anyone, no login | Storybook site layout (awning header, footer) | C1 to C12 |
| Staff sign-in | `/staff/login` | Staff | Plain centred card | S1 |
| Front staff | `/staff/*` | Front, Admin | Mobile-first staff shell with bottom tabs | F1 to F9 |
| Kitchen | `/kitchen` (plus `/staff/sold-out`) | Kitchen, Front, Admin | Full-screen ticket board | K1, F9 |
| Admin | `/admin/*` | Admin only | Sidebar on tablet and desktop, bottom tabs on phone | A1 to A18 |

**Code layout inside the Laravel Rust app**

- `src/models/`: one model per table in the data model below.
- `src/http/handlers/{site,staff,kitchen,admin}/`: request handlers per area, returning Inertia pages.
- `src/http/middleware/`: `RequireRole(admin|front|kitchen)` and `HandleInertiaRequests` (shares cafe settings, open/paused state and the signed-in staff member).
- `src/services/`: `Pricing` (prices, add-ons, discount rules, bill totals), `Orders` (state changes and logging), `Hours` (open now, pickup slots).
- `src/events/`: broadcast events such as `OrderPlaced`, `OrderAccepted`, `ItemStatusChanged`, `TableChanged`, `SoldOutChanged`.
- `src/routes/channels.rs`: private channels `front`, `kitchen`, `tables`, each checked against the staff role.
- `src/console/mod.rs`: the schedule (expire unpaid orders every minute, nightly backup).
- `resources/js/pages/{site,staff,kitchen,admin}/`: React pages; `resources/js/components/{site,kit}/`: the two component sets from the design canvas.

**Permissions**

| Action | Admin | Front | Kitchen |
| --- | --- | --- | --- |
| Menu, homepage, gallery, tables, discounts, settings, staff | Yes | No | No |
| Reports, feedback, activity log, back-entry | Yes | No | No |
| Take orders, accept QR orders, confirm payments, move, cancel, bill, discounts | Yes | Yes | No |
| Kitchen screen: Preparing and Ready | Yes | View | Yes |
| Sold-out switches | Yes | Yes | Yes |

Every write action that the PRD lists as logged goes through one `ActivityLog::record(staff, action, subject, details)` call, so the audit log is complete by construction.

## Data model

About 25 tables in five groups. Money is stored as whole rupees in integer columns (menu prices have no paisa), and every order line copies its price and name at the moment it is placed, so later menu changes never touch open or old orders.

| Group | Table | Key columns | Phase |
| --- | --- | --- | --- |
| Staff | `users` | name, username, password, role (admin/front/kitchen), active | 1 |
| Staff | `activity_logs` | user\_id, action, subject\_type, subject\_id, details (JSON), back\_entered, created\_at | 2 |
| Menu | `categories` | name, position, hidden | 1 |
| Menu | `dishes` | category\_id, name, slug, base\_price, description, photo, tags (veg, non-veg, new, bestseller), sold\_out, hidden, position, per\_variant\_photo, per\_variant\_description | 1 |
| Menu | `dish_variants` | dish\_id, name, price, photo, description, sold\_out, position | 1 |
| Menu | `addons` and `dish_addon` | name, price; which dishes offer which add-on | 1 |
| Menu | `combos` and `combo_items` | name, price, hidden; dish or variant + quantity | 1 |
| Site | `home_sections` | type (hero, featured, offers, about, hours, map, contact), position, visible, content (JSON) | 1 |
| Site | `hero_slides` | photo, heading, text, button label and link, position | 1 |
| Site | `gallery_photos` | path, caption, position | 1 |
| Site | `settings` | key, value (JSON): cafe details, PAN, opening hours per day, pause switch, QR guards, Fonepay QR image, expiry minutes | 1 (details, hours), 3 (rest) |
| Floor | `floor_tables` | name, cell (e.g. d7), area (inside/outside), qr\_token, status (free/occupied) | 2 |
| Orders | `bills` | table\_id or takeaway, status (open/paid/closed), receipt\_code, totals cache | 2 |
| Orders | `orders` | number (e.g. A27), bill\_id, type (dine\_in/takeaway), channel (staff/qr/online/back\_entry), status, guest\_name, guest\_phone, pickup\_at, placed\_at, accepted\_by, cancelled\_by, cancel\_reason | 2 |
| Orders | `order_items` | order\_id, dish\_id, variant\_id, name and price snapshot, quantity, note, status (new/preparing/ready/served/removed), discount\_rule\_id, rule\_discount | 2 |
| Orders | `order_item_addons` | order\_item\_id, name and price snapshot | 2 |
| Billing | `discount_rules` | name, percent, days, start\_time, end\_time, scope (all/selected), active | 2 |
| Billing | `discount_rule_dish` | rule\_id, dish\_id | 2 |
| Billing | `manual_discounts` | bill\_id, order\_item\_id (null = whole bill), kind (percent/amount/free), value, user\_id | 2 |
| Billing | `bill_parts` | bill\_id, label, split mode (dish/equal/custom), amount | 2 |
| Billing | `payments` | bill\_id, bill\_part\_id, method (cash/qr\_counter/qr\_online), amount, screenshot path, status (pending/confirmed/rejected), confirmed\_by, paid\_at | 2 (cash, counter QR), 3 (online) |
| Guests | `feedback` | bill\_id, rating 1 to 5, comment | 3 |

**Rules the schema enforces**

- An order belongs to one bill; a table has at most one open bill, so later rounds join the running bill and moving a table moves the bill.
- `placed_at` is set by the server, or typed by the admin for back-entered orders, and drives both discounts and reports.
- `type` and `channel` are separate, so delivery can be added later as a new type without touching the rest.
- Payment screenshots live on the private disk and are only served to signed-in staff.

## Key business logic

The risky parts are money, order states and live updates, so each lives in one service with its own tests rather than spread across screens.

### Pricing and discounts (`Pricing` service)

1. Line price = variant price (or dish base price) + add-on prices, times quantity, copied onto the order line when placed.
2. Scheduled rules are checked against the order’s `placed_at` in Nepal time (Asia/Kathmandu): weekday, optional time window, scope. If several match a line, the biggest percentage wins; they never stack.
3. Manual discounts apply after rule discounts: per line (percent, amount or free), then on the whole bill.
4. Bill total = sum of lines − rule discounts − manual discounts. No VAT or service charge. Rounded to whole rupees.
5. Balance due = total − confirmed payments (online payments already confirmed are deducted at the counter).
6. Split bill makes `bill_parts`: by dish (each part owns chosen lines), equally (total ÷ people, remainder rupees on the first part) or custom amounts that must add up to the total. Each part takes one or more payments, so cash + QR mixes work per part.

### Order and dish states (`Orders` service)

| From | Event | To | Who |
| --- | --- | --- | --- |
| (new QR order, accept guard on) | placed | Waiting for acceptance | System |
| (new online takeaway) | placed | Waiting for payment | System |
| Waiting for payment | screenshot confirmed | In kitchen | Front |
| Waiting for payment | no screenshot within expiry minutes, or rejected | Expired or Cancelled | Scheduler, Front |
| Waiting for acceptance | accepted | In kitchen | Front |
| (staff order, or QR with accept guard off) | placed | In kitchen | System |
| (back-entered order) | saved | Paid / Closed, never shown in kitchen | Admin |
| In kitchen | every live dish Ready | Ready | System |
| Ready | served or picked up | Served | Front |
| Served | bill fully paid | Paid / Closed | Front |
| Any open state | cancel | Cancelled (logged, no refund) | Front |

Dishes move New → Preparing → Ready (kitchen) → Served (front), or Removed by front staff at any point. Every transition is one function that checks the role, writes the change, records the activity log and fires a broadcast event, in one database transaction.

### Guards, hours and expiry

- Table QR links carry a random `qr_token`, not the table number, so URLs cannot be guessed.
- Guard 1: if “table must be occupied” is on and the table is free, the QR page shows “Please ask our staff to seat you”. Guard 2: if “staff must accept” is on, QR orders wait for Accept. Each is a setting.
- Takeaway is open only inside today’s opening hours and while not paused; pickup slots are offered in 15-minute steps up to closing. Pause never blocks table QR.
- A scheduler task runs every minute and expires online orders with no screenshot after the set minutes (default 15).
- Order numbers are a letter plus a counter that resets daily (A1, A2 … A99, then B1), easy to say out loud.

### Live updates

- Private Reverb channels: `front` (new orders, payments waiting, Ready dishes), `kitchen` (accepted orders, removals, sold-out) and `tables` (floor map status). Channel callbacks check the staff role.
- Pages use Inertia live props where a page only needs fresh data, and `useEcho` where it needs a sound or a toast.
- New-order sounds play on the front and kitchen screens; browsers need one tap to allow sound, so each staff screen shows a “Tap to turn on sound” button at the start of a shift.
- Public pages do not use WebSockets; they read sold-out state on load and the server re-checks it when an order is placed.

## Design system

The Storybook kitchen canvas becomes Tailwind theme tokens plus two React component sets: a playful one for guests and a calmer kit for staff. Components are built first, in a hidden `/dev/kit` page that mirrors the canvas boards, so every screen after that is assembly.

**Theme tokens (from the canvas source)**

| Token | Value | Used for |
| --- | --- | --- |
| Orange | #F48F27, dark edge #C2600A | Primary buttons, highlights; #C2600A for orange text |
| Blue | #466695, dark edge #2F4A72 | Awning stripes, links, secondary actions |
| Navy ink | #16202F | Text and the 3 px outlines |
| Cream ground | #FFF7EE | Page background |
| Chalkboard | #1F2F4B in wood #8A5A35 frame | Specials board on Home |
| Staff card border | #E8DCCD; input border #C9D3E3 | Admin cards and fields |
| Success / danger | #2F8F5B / #B42318 | Status badges, confirm and cancel |
| Chart colours | Cash #D9731A, QR #3567B0 | Sales report |
| Fonts | Grandstander (headings, guest UI), Patrick Hand (handwritten accents), Lexend (staff body) | Self-hosted WOFF2 for speed |

**Guest components (`components/site`)**: striped scalloped awning header, chunky button with darker bottom edge (56 px tall), outlined card, category chip, dish row with no-photo placeholder, variant and add-on picker, cart panel and phone drawer, notice bar, specials chalkboard, gallery grid and lightbox, receipt card, star rating.

**Staff kit (`components/kit`)**: buttons (primary, blue, secondary, ghost, danger, success; 44 px minimum), inputs, toggles, status badges for every order and dish state, data table with phone card view, floor-map grid and table tile, kitchen ticket, bill and split editor, chart card, sidebar and bottom-tab shells, toasts and confirm dialogs. These wrap the shadcn-style Radix primitives the new app ships with where it helps (dialogs, dropdowns, selects).

Customer pages are built from the desktop boards and the phone boards together, mobile first, since guests mostly use phones. Staff pages follow the phone and tablet boards.

## Build milestones

The build runs in 11 milestones across the PRD’s three phases. Each milestone ends with something the owner can click through, and each phase ends live on khimbonoobowl.com.np before the next starts. No dates are set, matching the PRD.

| # | Milestone | Pages | Done when |
| --- | --- | --- | --- |
| 0 | Foundation: `laravel new khimbo --rust`, PostgreSQL, repo, CI, staging on the home server, theme tokens, fonts, `/dev/kit` page | none | Staging URL shows the component kit matching the canvas |
| **Phase 1** | **Public website** |  |  |
| 1 | Staff sign-in and admin shell; settings for cafe details and hours | S1, A18 (part) | Owner signs in and edits cafe details |
| 2 | Menu management with the full starting menu seeded from the PRD (variants, add-ons, tags, combos) | A2, A3, A4, A5 | Owner edits any dish, variant or price |
| 3 | Public Menu page, no-photo layout, sold-out greyed | C2, C12 (part) | Menu matches the printed menu on phone and desktop |
| 4 | Homepage CMS and Gallery | C1, A6, C9, A7 | Owner changes slides, featured dishes, offers and photos alone |
| 5 | Phase 1 launch: domain, HTTPS, SEO tags and social preview, backups | none | khimbonoobowl.com.np is live |
| **Phase 2** | **In-cafe operations** |  |  |
| 6 | Staff accounts, roles, activity log; floor map and table editor | A16, A17, F2, F3, A8 | 12 tables on the 6 × 7 grid; staff mark tables occupied |
| 7 | Staff order entry, kitchen screen with live updates and sounds, sold-out switches | F4, F5, F6, F1 (part), K1, F9 | An order entered on a phone appears on the kitchen tablet in seconds |
| 8 | Billing: discounts (rules and manual), split, mixed payment, digital receipt | F7, F8, A10, C10 | A table’s bill is split and paid cash + QR; guest opens the receipt QR |
| 9 | Reports, order history, back-entry, dashboard | A1, A11, A12, A13, A14 | Owner sees today’s cash vs QR totals and best and worst sellers |
| **Phase 3** | **Guest self-ordering** |  |  |
| 10 | Table QR ordering with both guards, QR code sheet, Accept flow | C3, C4, C7, A9, F1 (accept) | A guest orders from a table QR and front staff accept it |
| 11 | Online takeaway with pickup time, Fonepay QR + screenshot, staff confirm, expiry, pause switch, dine-in pay online, feedback | C5, C6, C8, C11, F1 (payments), A15, A18 (rest) | A takeaway order is paid, confirmed and reaches the kitchen |

Phase 2 runs for a week or two of real service with staff before phase 3 opens guest ordering, as the PRD suggests.

## Hosting, deployment, backups and testing

The site runs on the owner’s home server: Cloudflare Tunnel (`cloudflared`) brings public traffic in, Caddy routes it on the box, and the app, queue worker, WebSocket server and PostgreSQL run as local services. No ports are opened on the home router and Cloudflare handles HTTPS at its edge.

**The server**: a Lenovo ideapad 110 laptop running Arch Linux (x86-64), Intel Celeron N3060 (2 cores), 3.7 GiB RAM, 6 GiB swap, about 400 GiB free disk, on Wi-Fi. That is enough for one cafe because Laravel Rust compiles to a small native binary, but it shapes four choices:

| Constraint | Choice |
| --- | --- |
| Slow 2-core CPU, little RAM | Never compile on the laptop. GitHub Actions builds the x86-64 release binary and front-end assets; the server only runs them. Expected use at peak: under 1 GiB RAM for app, queue, Reverb and database together. |
| Arch’s official repos ship PostgreSQL and MariaDB, not MySQL | Use PostgreSQL, which is also Laravel Rust’s default driver. Tuned small: `shared_buffers=256MB`, `max_connections=30`. |
| Arch is a rolling release | Update the system on a quiet day, not mid-service; restart the Khimbo services after each update and check `/up`. |
| Wi-Fi link and home power | Use an ethernet cable to the router if possible. The laptop battery already rides through short power cuts; the router needs a small UPS too, or the site drops when power does. |

**How a request flows**

1. Guest or staff browser → `https://khimbonoobowl.com.np` → Cloudflare edge (TLS, caching of `/build/*` assets).
2. Cloudflare Tunnel → `cloudflared` on the home server → `http://localhost:80` (Caddy).
3. Caddy sends `/app/*` (WebSocket upgrades) to Reverb on `127.0.0.1:8080`; everything else to the Laravel Rust app on `127.0.0.1:8000`.
4. The app talks to PostgreSQL on localhost and pushes broadcast events to Reverb through the local queue worker.

**Services on the server (systemd units)**

| Service | Command | Listens on |
| --- | --- | --- |
| `khimbo-web` | `./khimbo` (release binary) | 127.0.0.1:8000 |
| `khimbo-queue` | `./khimbo queue:work` | none |
| `khimbo-reverb` | `./khimbo reverb:start` with `REVERB_SERVER_HOST=127.0.0.1`, `REVERB_SERVER_PORT=8080` | 127.0.0.1:8080 |
| `khimbo-schedule.timer` | `./khimbo schedule:run` every minute | none |
| `postgresql` | PostgreSQL | localhost only |
| `caddy`, `cloudflared` | existing setup; add one site block and one tunnel hostname | :80 local |

**Caddy site block (sketch)**

```
http://khimbonoobowl.com.np {
    @ws path /app/*
    reverse_proxy @ws 127.0.0.1:8080
    reverse_proxy 127.0.0.1:8000 {
        header_up X-Forwarded-Proto https
    }
}
```

The block uses `http://` because Cloudflare already terminates HTTPS. Caddy should trust Cloudflare’s addresses and pass `CF-Connecting-IP` as the client IP, so login throttling counts real guest IPs rather than the tunnel’s.

**App settings for this setup**: `SERVER_HOST=127.0.0.1`, `SERVER_PORT=8000`, `REVERB_HOST=khimbonoobowl.com.np`, `REVERB_PORT=443`, `REVERB_SCHEME=https`, `REVERB_APP_ALLOWED_ORIGINS=https://khimbonoobowl.com.np`. Cloudflare Tunnel carries WebSockets with no extra setup.

**The WebSocket caveat**: the Laravel Rust docs call the built-in `reverb:start` server “for local development” because it runs in one process with connections held in memory and cannot spread across servers. That limit does not matter here: one server, about 5 staff screens and a few dozen guests at peak. If it proves unstable, the fallback is a standalone Pusher-compatible server (official PHP Reverb or Soketi) on the same port, with no app code changes. This is the one part of the plan to test early, in milestone 0.

**Deployment**

- Code in a private GitHub repository. GitHub Actions runs the tests and builds the release binary and front-end assets for x86-64 Linux, then copies them to the laptop over SSH.
- A small deploy script on the server pulls the build, runs `./khimbo migrate --force`, and restarts the web, queue and Reverb services. Restarts take seconds.
- A `staging.khimbonoobowl.com.np` tunnel hostname runs a second copy on other ports for previews.
- Secrets (`APP_KEY`, database password, Reverb keys) live in the server’s `.env`, never in the repository.

**Backups and outages**

- Nightly `pg_dump` plus the `storage/app` folder (photos, payment screenshots), copied off the house to cloud storage (for example Cloudflare R2 or Google Drive via rclone), kept 14 days. A home disk or power failure must never lose orders.
- A UPS for the server and router is strongly advised; during a power or internet cut the PRD’s paper fallback and back-entry cover the gap.
- Payment screenshots stay in private storage, served only to signed-in staff through a checked route.
- Login throttled to 5 attempts a minute; CSRF on all forms; staff sessions expire after 12 hours.

**Testing**

- Unit tests for every rule in the Pricing and Orders services (discount overlap, Saturday 7:59 PM vs Sunday, split remainders, mixed payments, back-entered orders).
- Feature tests per route group checking that each role can open only its own pages.
- Playwright smoke tests: table QR order to kitchen to bill to receipt, and takeaway with screenshot confirm.
- Each milestone is shown on staging before it goes to production.

## Needed from the owner before building

Four things unblock milestone 0; the rest can arrive during phase 1.

- [ ] A private GitHub repository connected to this project (in Project settings), so the code has a home.
- [ ] SSH access to the home server for deployments (for example through a Cloudflare Tunnel SSH hostname), plus a tunnel hostname for the site and one for staging.
- [ ] Access to the DNS settings for khimbonoobowl.com.np (the .com.np registrar or whoever manages it).
- [ ] The logo file (SVG or a large PNG).
- [ ] Cafe PAN number and street address for the receipt and the map (phase 1 homepage, phase 2 receipt).
- [ ] A few cafe photos for the hero slider, About section and gallery (phone photos are fine).
- [ ] The Fonepay merchant QR image (needed only in phase 3).

## Sources

- [Laravel Rust overview](https://laravel.com/rust), [installation](https://laravel.com/rust/docs/installation), [directory structure](https://laravel.com/rust/docs/structure), [authentication](https://laravel.com/rust/docs/authentication), [broadcasting](https://laravel.com/rust/docs/broadcasting), [deployment](https://laravel.com/rust/docs/deployment)
- [Laravel Rust WebSockets guide](https://laravel.com/rust/docs/websockets), [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/)
