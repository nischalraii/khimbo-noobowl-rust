# 02-03 Dish editor (A3)

**Milestone 2** (Menu management) · **Phase** 1 · **Pages** A3 · **Branch** `task/02-03-dish-editor`

**Needs merged first:** 02-02

## Read first
- page-list.md: A3
- prd.md: Menu management (Dish, Variants, Paid add-ons, Photos and descriptions with variants, Tags, Prices)
- Design boards: AdminManage
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- A3 `/admin/menu/{dish}` and create page: name, category, base price, description, photo, tags (Veg / Non-veg / New / Bestseller), sold-out, hidden.
- Variants: add, edit, reorder, delete, each with own price and own sold-out.
- Add-ons: pick which add-ons the dish offers; manage the add-on list inline.
- Two independent toggles: one shared photo vs per-variant photos, one shared description vs per-variant descriptions.
- Photo upload: resize and save as WebP with the Rust `image` crate on the public disk; keep the original out of public.

## Rules that must hold
- A price change applies only to new orders (orders copy prices, so nothing to do here beyond not touching order tables).

## Data
- Uses 02-01 tables.

## Tests to add
- Validation: price is a positive integer; a dish with variants uses variant prices.
- Upload rejects non-images and files over 5 MB.

## Done when
- [ ] The owner edits any dish, variant, add-on or price, uploads a photo, and sees the change on reload.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
