# Task index

Work top to bottom. One task = one branch = one pull request. Tick a box when its PR is merged.

Each task file says which spec sections and design boards to read. Phase 2 (milestones 6 to 9) should run in the cafe for a week or two before phase 3 opens guest ordering.


## Milestone 0: Foundation

- [ ] [00-01 Scaffold the app and get CI green](00-01-scaffold.md)
- [ ] [00-02 Theme tokens and fonts](00-02-theme.md)
- [ ] [00-03 Guest component set and /dev/kit page](00-03-guest-kit.md) (after 00-02)
- [ ] [00-04 Staff component kit](00-04-staff-kit.md) (after 00-02)
- [ ] [00-05 Reverb smoke test, staging and deploy scaffolding](00-05-staging.md) (after 00-01)

## Milestone 1: Staff sign-in, admin shell, settings (Phase 1)

- [ ] [01-01 Staff users, roles and sign-in](01-01-staff-login.md) (after 00-01, 00-04)
- [ ] [01-02 Admin shell and activity log service](01-02-admin-shell.md) (after 01-01)
- [ ] [01-03 Settings: cafe details and opening hours (A18, part 1)](01-03-settings-hours.md) (after 01-02)

## Milestone 2: Menu management (Phase 1)

- [ ] [02-01 Menu schema and the starting menu](02-01-menu-schema.md) (after 00-01)
- [ ] [02-02 Categories (A4) and dish list (A2)](02-02-menu-admin-lists.md) (after 02-01, 01-02)
- [ ] [02-03 Dish editor (A3)](02-03-dish-editor.md) (after 02-02)
- [ ] [02-04 Combos (A5)](02-04-combos.md) (after 02-03)

## Milestone 3: Public menu (Phase 1)

- [ ] [03-01 Public menu page (C2) and site layout](03-01-public-menu.md) (after 02-01, 00-03)

## Milestone 4: Home and gallery (Phase 1)

- [ ] [04-01 Home page (C1)](04-01-home.md) (after 03-01, 01-03)
- [ ] [04-02 Homepage editor (A6)](04-02-homepage-editor.md) (after 04-01)
- [ ] [04-03 Gallery (C9) and gallery manager (A7)](04-03-gallery.md) (after 03-01)

## Milestone 5: Phase 1 launch (Phase 1)

- [ ] [05-01 SEO, social preview and launch polish](05-01-seo.md) (after 04-03)
- [ ] [05-02 Phase 1 go-live: backups and cutover runbook](05-02-go-live.md) (after 05-01, 00-05)

## Milestone 6: Staff and floor (Phase 2)

- [ ] [06-01 Staff accounts (A16)](06-01-staff-accounts.md) (after 01-02)
- [ ] [06-02 Activity log page (A17)](06-02-activity-log.md) (after 06-01)
- [ ] [06-03 Floor map (F2) and table detail (F3)](06-03-floor-map.md) (after 06-01, 00-05)
- [ ] [06-04 Table editor (A8)](06-04-table-editor.md) (after 06-03)

## Milestone 7: Orders and kitchen (Phase 2)

- [ ] [07-01 Orders schema and Orders service](07-01-orders-core.md) (after 02-01, 06-03)
- [ ] [07-02 Staff new order (F4)](07-02-staff-new-order.md) (after 07-01)
- [ ] [07-03 Kitchen screen (K1)](07-03-kitchen.md) (after 07-02)
- [ ] [07-04 Today's orders (F5) and order detail (F6)](07-04-orders-pages.md) (after 07-03)
- [ ] [07-05 Sold-out switches (F9)](07-05-sold-out.md) (after 07-02)
- [ ] [07-06 Live orders front screen (F1 ready list) and move table](07-06-front-live.md) (after 07-04)

## Milestone 8: Billing (Phase 2)

- [ ] [08-01 Pricing service: discounts, totals and splits](08-01-pricing.md) (after 07-01)
- [ ] [08-02 Discount rules admin (A10)](08-02-discount-rules.md) (after 08-01)
- [ ] [08-03 Billing (F7)](08-03-billing.md) (after 08-01, 07-06)
- [ ] [08-04 Paid screen (F8) and digital receipt (C10)](08-04-receipt.md) (after 08-03)

## Milestone 9: Reports (Phase 2)

- [ ] [09-01 Order history (A11) and back-entry (A12)](09-01-history-backentry.md) (after 08-03)
- [ ] [09-02 Sales report (A13) and best/worst sellers (A14)](09-02-reports.md) (after 09-01)
- [ ] [09-03 Today dashboard (A1)](09-03-dashboard.md) (after 09-02)

## Milestone 10: Table QR ordering (Phase 3)

- [ ] [10-01 Table QR codes (A9)](10-01-table-qr.md) (after 06-04)
- [ ] [10-02 Table QR ordering (C7, C3, C4)](10-02-qr-ordering.md) (after 10-01, 08-01)
- [ ] [10-03 Accept QR orders on the front screen (F1)](10-03-accept.md) (after 10-02, 07-06)

## Milestone 11: Online takeaway (Phase 3)

- [ ] [11-01 Settings part 2 and pause switch (A18)](11-01-settings-rest.md) (after 09-03, 10-02)
- [ ] [11-02 Online takeaway checkout (C5, C6)](11-02-takeaway.md) (after 11-01)
- [ ] [11-03 Payment confirmation and expiry (F1)](11-03-payment-confirm.md) (after 11-02)
- [ ] [11-04 Dine-in pay online (C8)](11-04-pay-online.md) (after 11-03)
- [ ] [11-05 Feedback (C11) and feedback admin (A15)](11-05-feedback.md) (after 08-04)
