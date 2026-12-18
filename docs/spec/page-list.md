# Khimbo Noobowl website page list

Dec 18, 2026 · @Nischal Rai

The PRD needs 41 pages and screens in four areas: 12 on the customer website, 10 for staff sign-in and front staff, 1 kitchen screen and 18 in the owner’s admin panel. Some “pages” are pop-ups or sheets over another page; they are listed because each needs its own design and build.

- **Phase** is the PRD launch phase that needs the page: 1 Public website, 2 In-cafe operations, 3 Guest self-ordering.
- **Design** says what the Storybook kitchen canvas already has. **Done** means a full board exists. **Kit** means the parts are drawn in the admin/staff kit but the full page layout is not. **Missing** means nothing is drawn yet.
- Web addresses are suggestions for the build and can change.
- Who can open each staff page follows the PRD roles: Admin sees everything, Front staff sees the front pages, Kitchen sees only the kitchen screen and sold-out.

## Customer website

Guests never log in. Home, Menu and Gallery ship in phase 1; ordering, payment and feedback ship in phase 3. All customer pages are drawn for desktop only so far, but guests will mostly use phones (see Gaps).

| # | Page | Address | What it does | Phase | Design |
| --- | --- | --- | --- | --- | --- |
| C1 | Home | / | Hero slider, specials board (featured dishes), current offers, about, opening hours, map, contact and social links. Shows the “online orders paused” notice bar when paused. | 1 | Done |
| C2 | Menu | /menu | All categories and dishes with prices, variants, add-ons, tags and sold-out greyed out. Works with no photos. “Order” button starts takeaway. | 1 | Done |
| C3 | Dish options (pop-up over Menu) | none | Pick variant, add-ons, quantity and a short note, then add to order. | 3 | Done |
| C4 | Cart (side panel on Menu and table order) | none | Review items, change quantities, see automatic discount and total, go to checkout. | 3 | Done (phone) |
| C5 | Takeaway checkout | /order/checkout | Name and phone, pickup time (as soon as possible or later today), “no cancellations or refunds” notice, Fonepay QR, payment screenshot upload. | 3 | Done |
| C6 | Order placed | /order/{number} | Order number and summary; says staff are checking the payment. | 3 | Done |
| C7 | Table QR order | /t/{table} | Opened by a table QR. Same ordering screen with the table filled in, later rounds, “already on your bill” list. | 3 | Done |
| C8 | Dine-in pay online | /t/{table}/pay | Optional: guest pays the unpaid balance by Fonepay QR and uploads a screenshot. | 3 | Done (desktop and phone) |
| C9 | Gallery | /gallery | Photo grid with captions and a lightbox. | 1 | Done |
| C10 | Digital receipt | /r/{code} | Opened from the receipt QR. Cafe name, logo, PAN, order number, date, items, discounts, total, payment methods; download. | 2 | Done |
| C11 | Feedback | on the receipt page | 1 to 5 stars and an optional comment, private to the owner. | 3 | Done |
| C12 | Notices and error pages | various | “Ask staff to seat you”, round sent, takeaway paused, closed now, order timed out, payment not found, empty cart, page not found. | 1 and 3 | Done |

## Staff sign-in and front staff

Front staff run the floor from a phone or tablet. These pages update live and play a sound for new QR and online orders. The admin can open all of them too.

| # | Page | Address | What it does | Phase | Design |
| --- | --- | --- | --- | --- | --- |
| S1 | Staff sign in | /staff/login | Username and password; each role lands on its own home page. Admin sign-in is needed from phase 1. | 1 | Done |
| F1 | Live orders (front screen) | /staff/live | Incoming orders with sound; Accept or Reject QR orders; payment screenshots to Confirm or Reject; “Ready to serve” list with table or takeaway name. | 2 (accept and payment parts in 3) | Done (phone) |
| F2 | Floor map | /staff/tables | 6 by 7 grid with all 12 tables and their status: Free, Occupied, New order, Food ready, Bill unpaid. Flags occupied tables whose bill is paid. | 2 | Done |
| F3 | Table detail (sheet over the map) | /staff/tables/{table} | Running order by round with dish states; mark occupied or free; add order; move to another table; go to billing. | 2 | Done (phone) |
| F4 | New order (staff entry) | /staff/orders/new | Pick dine-in table or takeaway (name, optional phone and pickup time); add dishes, variants, add-ons, notes. Goes straight to the kitchen. | 2 | Done |
| F5 | Today’s orders | /staff/orders | All open and recent orders with filters for dine-in, takeaway and state; search by order number; takeaway pickups by time. | 2 | Done (phone) |
| F6 | Order detail | /staff/orders/{number} | Dishes and their states; remove a dish or cancel the order with optional reason; mark served or picked up; mark not collected; view payment screenshot. | 2 | Done (phone) |
| F7 | Billing | /staff/bill/{order} | Bill with automatic and manual discounts, mark dish free, split by dish, equally or custom amounts, cash, QR or mixed payment per part. | 2 | Done |
| F8 | Paid and receipt QR | after billing | Payment done screen showing the receipt QR for the guest to scan. | 2 | Done |
| F9 | Sold-out switches | /staff/sold-out | Quick on/off for each dish and each variant. Shared with kitchen staff. | 2 | Done |

## Kitchen

The kitchen works from one screen on a phone or tablet, plus the shared sold-out page (F9).

| # | Page | Address | What it does | Phase | Design |
| --- | --- | --- | --- | --- | --- |
| K1 | Kitchen screen | /kitchen | Accepted orders only, oldest first, as tickets with order number, table or “Takeaway + pickup time”, dishes, variants, add-ons and notes. Big Preparing and Ready buttons per dish, cancelled dishes clearly marked, sound on new orders. | 2 | Done (tablet and phone) |

## Admin / owner

Only the Admin role sees these pages. Menu, homepage, gallery and basic settings are needed in phase 1 so the owner can run the public site alone.

| # | Page | Address | What it does | Phase | Design |
| --- | --- | --- | --- | --- | --- |
| A1 | Today dashboard | /admin | Today’s sales (cash vs QR), open orders, best and slowest sellers, quick “Pause online orders” switch. | 2 | Done |
| A2 | Dishes | /admin/menu | All dishes by category, drag to reorder, hide, sold-out, price at a glance. | 1 | Done |
| A3 | Dish editor | /admin/menu/{dish} | Name, category, price, variants with own prices, add-ons, photo and description (shared or per variant), tags Veg / Non-veg / New / Bestseller. | 1 | Done |
| A4 | Categories | /admin/menu/categories | Add, rename, reorder and hide categories. | 1 | Done |
| A5 | Combos / sets | /admin/menu/combos | Bundle dishes at a special price. Built now, unused today. | 1 | Done |
| A6 | Homepage editor | /admin/homepage | Edit, reorder, show or hide each section: slides, featured dishes, offers, about, map, contact. | 1 | Done |
| A7 | Gallery manager | /admin/gallery | Upload, caption, reorder and delete photos. | 1 | Done |
| A8 | Tables and floor map editor | /admin/tables | Add, rename, delete and move tables on the grid; grow the grid. | 2 | Done (edit mode) |
| A9 | Table QR codes | /admin/tables/qr | Download or print each table’s QR code, or a sheet of all 12. | 3 | Done |
| A10 | Discount rules | /admin/discounts | List, add, edit, pause or delete scheduled rules (days, time window, %, whole menu or chosen dishes). | 2 | Done |
| A11 | Order history | /admin/orders | Every order by date range, type, state and staff, including cancelled, expired and back-entered ones; opens the order detail. | 2 | Done (phone) |
| A12 | Back-enter paper order | /admin/orders/back-enter | Enter a paper order with its original date, time, items and payment; skips the kitchen. | 2 | Done |
| A13 | Sales report | /admin/reports/sales | Totals for today or a date range, split cash vs QR/online, with a chart. | 2 | Done (phone) |
| A14 | Best and worst sellers | /admin/reports/dishes | Dishes ranked by quantity sold for a date range. | 2 | Done (phone) |
| A15 | Customer feedback | /admin/feedback | Star ratings and comments, linked to the order. | 3 | Done (phone) |
| A16 | Staff accounts | /admin/staff | List, add, edit role, reset password, disable. | 2 | Done (phone) |
| A17 | Activity log | /admin/log | Every logged action (orders, accepts, cancels, moves, discounts, payments, sold-out, settings) filtered by date, staff and action. | 2 | Done (phone) |
| A18 | Settings | /admin/settings | Opening hours per day, pause online orders, the two QR guards, Fonepay QR image, unpaid order expiry, cafe details (name, logo, PAN, address, phone, email, socials). | 1 (hours, details), 3 (rest) | Done |

## Design coverage

Every one of the 41 pages now has a design on the canvas. On 18 Dec 2026 two new canvas pages and two new boards filled the gaps:

- **Customer site (phone):** Home, Menu, menu drawer, Gallery and photo viewer; dish options, cart, takeaway checkout, order placed; table QR order, round sent, pay online, receipt and feedback; all seven notice and error screens.
- **Staff and admin screens (phone, tablet):** live orders (incoming, payments, ready), table detail, order detail, today’s orders; the kitchen screen on a tablet and a phone; order history, sales report, best and worst sellers, feedback, staff accounts and activity log.
- **New pages:** Dine-in pay online (C8) on the desktop customer page, and Table QR codes with an A4 print sheet (A9) on the admin page.

Staff and admin list pages are drawn for phones; on desktop they reuse the data tables in the admin and staff kit.
