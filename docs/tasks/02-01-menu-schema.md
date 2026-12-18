# 02-01 Menu schema and the starting menu

**Milestone 2** (Menu management) · **Phase** 1 · **Pages** none · **Branch** `task/02-01-menu-schema`

**Needs merged first:** 00-01

## Read first
- prd.md: Menu management (Structure, Starting menu data, the Laphing note)
- build-plan.md: Data model (Menu group)
- Design boards: none
- `AGENTS.md`, `docs/REVIEW.md`

## Build
- Migrations for categories, dishes, dish_variants, addons, dish_addon, combos, combo_items as in the build plan.
- Seeder with the PRD's full starting menu: 6 categories in order (Food, Snacks, Hot drinks, Cold drinks, Mocktails, New arrivals), every dish, variant and price exactly as the PRD table.
- Laphing is ONE dish with variants Chauchau 70, Chips 80, Mix 90 and a Jhol add-on +10. Khimbo Creamy Noodles 220 has a chicken add-on +40. Chicken is a variant, never a separate category.
- Models with relations and ordering by `position`.

## Rules that must hold
- Prices are integer rupees.
- Sold-out exists on dish and on each variant.

## Data
- categories, dishes, dish_variants, addons, dish_addon, combos, combo_items

## Tests to add
- Seeder test: 6 categories; Momo has 4 variants with prices 140/180/200/220; Laphing has 3 variants and the Jhol add-on.

## Done when
- [ ] `laravel db:seed` loads the menu and it matches the printed menu in the PRD line by line.

## Not in this task
- Anything listed in a later task. Put ideas under Follow-ups in the PR.
