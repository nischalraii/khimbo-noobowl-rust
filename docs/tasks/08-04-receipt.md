# 08-04 Paid screen (F8) and digital receipt (C10)

**Milestone 8** (Billing) · **Phase** 2 · **Pages** F8, C10 · **Branch** `task/08-04-receipt`

**Needs merged first:** 08-03

## Read first
- page-list.md: F8, C10
- prd.md: Billing (Digital receipt)
- Design boards: AdminBilling, SiteReceipt, PhoneTable
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- F8: after payment, show a receipt QR (SVG from the Rust `qrcode` crate) for the guest to scan.
- C10 `/r/{code}`: cafe name, logo, PAN, order number, date and time, items, discounts, total, payment methods; download as an image or a print-friendly page saved as PDF.

## Rules that must hold
- `receipt_code` is random and unguessable.
- Feedback form slot (C11 comes in 11-05).

## Data
- bills.receipt_code

## Tests to add
- Unknown code gives 404; receipt totals equal the Pricing service totals.

## Done when
- [ ] The guest scans the receipt QR and sees a correct receipt on their phone.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
