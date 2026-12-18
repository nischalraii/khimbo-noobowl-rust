# 08-01 Pricing service: discounts, totals and splits

**Milestone 8** (Billing) · **Phase** 2 · **Pages** none · **Branch** `task/08-01-pricing`

**Needs merged first:** 07-01

## Read first
- prd.md: Discounts and cancellations; Billing (Bill, Split bill); Edge cases (all discount and payment rows)
- build-plan.md: Pricing and discounts
- Design boards: none
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- `discount_rules`, `discount_rule_dish`, `manual_discounts`, `bill_parts`, `payments` migrations.
- `Pricing` service: line price = (variant or base price + add-ons) x quantity; rule discount judged on the order's `placed_at` in Kathmandu time (weekday, optional time window, scope); overlapping rules do not stack, the biggest wins; manual discounts after rule discounts (per line: percent, amount or free; then whole bill); total rounded to whole rupees; balance = total - confirmed payments.
- Splits: by dish (each part owns chosen lines), equally (remainder rupees on the first part), custom (must add up to the total). Each part takes one or more payments (cash, qr_counter, qr_online) so mixed payment works.

## Rules that must hold
- No VAT or service charge.
- Seed the launch rule: 10% off the whole menu every Sunday.

## Data
- discount_rules, discount_rule_dish, manual_discounts, bill_parts, payments

## Tests to add
- Saturday 19:59 placed, paid Sunday: no Sunday discount.
- Sunday 10% then a manual discount on the reduced total.
- Two overlapping rules: bigger wins.
- Equal split of 1000 by 3 = 334/333/333.
- Custom split not adding up is rejected.
- Mixed cash 300 + QR 240.
- Online payment already confirmed is deducted from the balance.
- Mark dish free sets that line to 0 and is logged.

## Done when
- [ ] All pricing tests pass; no UI.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
