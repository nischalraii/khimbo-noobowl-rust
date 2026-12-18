# 11-02 Online takeaway checkout (C5, C6)

**Milestone 11** (Online takeaway) · **Phase** 3 · **Pages** C5, C6, C4 · **Branch** `task/11-02-takeaway`

**Needs merged first:** 11-01

## Read first
- page-list.md: C5, C6
- prd.md: Online takeaway; Edge cases (takeaway rows)
- build-plan.md: Guards, hours and expiry
- Design boards: SiteCheckout, SiteOrderPlaced, PhoneOrder
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- C5 `/order/checkout`: name and phone (typed, no OTP), pickup time (as soon as possible, or 15-minute slots later today up to closing), a clear "No cancellations or refunds" notice, the Fonepay QR image, payment screenshot upload.
- Screenshot stored on the PRIVATE disk; the order is Waiting for payment and never reaches the kitchen yet.
- C6 `/order/{number}`: order number, summary, "staff are checking your payment".

## Rules that must hold
- Only open inside today's hours and when not paused; no early cutoff.
- Guest phone numbers visible only to staff.
- Upload: images only, max 5 MB, re-encoded.

## Data
- payments (pending, screenshot path)

## Tests to add
- Closed or paused blocks checkout; slots end at closing; screenshot not reachable by a public URL.

## Done when
- [ ] A guest places a takeaway order on a phone and uploads a screenshot.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
