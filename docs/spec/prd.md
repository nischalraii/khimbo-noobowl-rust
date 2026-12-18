# Khimbo Noobowl website PRD

Dec 17, 2026 · @Nischal Rai

## Overview and goals

Khimbo Noobowl needs one website that is both its public face and its day-to-day operating tool. Guests browse the menu and order without logging in, and staff run tables, the kitchen, billing and reports from their phones.

Khimbo Noobowl is a single cafe in Nepal (no branch plans), open 11 AM to 8 PM, tagline “Slurp. Smile. Repeat.” Brand colors are orange #f48f27, blue #466695 and white. The site will live at khimbonoobowl.com.np.

**Goals**

- Give the cafe a polished public website the owner can update without a developer (homepage, menu, gallery).
- Let guests order without a login: dine-in by scanning a table QR, and takeaway online with prepayment.
- Replace paper order-taking: staff enter orders, the kitchen sees them on a screen, and billing happens on screen.
- Show the owner simple, accurate sales numbers (cash vs QR/online, best and worst sellers).

**Non-goals for now:** delivery, reservations, coupons, digital loyalty, inventory, printers, multiple branches, Nepali language. See Out of scope.

**Success looks like:** staff stop writing paper tickets, the kitchen works from the screen, takeaway orders arrive prepaid, and the owner can see daily sales split by payment type without adding it up by hand.

## Users and roles

There are three staff roles plus guests. Every staff member has their own login, created and disabled by the owner, and their actions are logged under their name.

| Role | Who | Can do |
| --- | --- | --- |
| Owner / Admin | Owner | Everything: menu, homepage, gallery, tables, discounts, settings, staff accounts, reports (admin only), feedback, audit log, back-entering paper orders |
| Front staff | Counter and floor staff | Mark tables occupied/free, accept QR orders, confirm online payments, enter dine-in and takeaway orders, move orders between tables, cancel orders or remove dishes, mark dishes served, toggle sold-out, apply manual discounts, split bills, take payment |
| Kitchen staff | Cooks | See accepted orders on the kitchen screen, mark each dish Preparing and Ready, toggle sold-out |
| Dine-in guest | Seated customer, no login | Scan the table QR, browse, order (more rounds allowed), see order number, view digital receipt, leave feedback |
| Takeaway guest | Online customer, no login | Browse, order with name and phone, pick a pickup time, pay by Fonepay QR, see order number |

## Public website

The public site has four pages: Home, Menu, Order and Gallery. There are no separate About or Contact pages; that content lives on Home. Everything is in English, mobile-first, and uses the brand colors and logo.

### Home (fully editable by admin)

The admin can edit, reorder, show or hide each homepage section:

1. **Hero banner / slider:** one or more slides, each with a photo, heading, short text and optional button (for example “Order takeaway” or “See menu”).
2. **Featured / new dishes:** admin picks dishes from the menu (today: Khimbo Noods & Balls, Khimbo Creamy Noodles, Cheesy Ring Sadeko).
3. **Current offers:** text and optional image; can show active discount rules automatically (for example “10% off every Sunday”).
4. **About the cafe:** short story with photo.
5. **Opening hours:** pulled from the hours setting so it always matches when online ordering is open.
6. **Location map:** embedded map plus address.
7. **Contact and social links:** phone, email, Instagram, TikTok, Facebook.

A site-wide notice bar shows when online ordering is paused (for example “Online orders are paused today”).

### Menu

- Shows every category and dish with price, variants and add-ons, plus optional photo, description and tags.
- Sold-out items stay visible but are greyed out and cannot be ordered.
- Looks good with no photos at all (text-first layout, brand-colored placeholders), because dish photos are not ready.
- Has an “Order” call-to-action leading to takeaway ordering.
- The existing printed Menu QR keeps working as it does today; it does not need to change.

### Order

- Takeaway ordering for anyone visiting the site, available only during opening hours and when not paused.
- Dine-in ordering opens on the same order screen when a guest scans a table QR (the table is pre-filled).
- Flows are described under Ordering flows.

### Gallery

- One photo gallery, no albums, no video, no Instagram feed.
- Only the admin uploads, reorders and deletes photos (optional caption).

## Menu management

The owner maintains the whole menu in the admin panel. The model must support variants, paid add-ons, notes and future combos, because the current menu already uses the first two.

**Structure**

- **Categories** (reorderable, can be hidden): Food, Snacks, Hot drinks, Cold drinks, Mocktails, New arrivals. There is no separate Chicken section; chicken is a variant of each dish.
- **Dish:** name, category, price, optional photo, optional short description, optional tags, sold-out toggle, hidden toggle.
- **Variants:** a dish can have options with their own prices. Example: Momo Veg Rs 140 / Buff Rs 180 / Pork Rs 200 / Chicken Rs 220. Each variant can be sold out on its own.
- **Paid add-ons:** optional extras with a price. Examples: Laphing Jhol +Rs 10, chicken in Creamy Noodles +Rs 40.
- **Dish note:** guests and staff can type a short free-text note per dish (for example “less oil”). No spice selector and no half plates.
- **Combos / sets:** a bundle of dishes at a special price. Built now, unused today.
- **Photos and descriptions with variants:** per dish, the admin chooses one shared photo and description for all variants, or a separate photo and description for each variant (two independent toggles).
- **Tags:** optional Veg / Non-veg, New and Bestseller tags the admin ticks.

**Sold-out:** a manual toggle per dish and per variant that kitchen staff, front staff and the admin can all use. No stock counts or inventory.

**Prices:** menu prices are final. No VAT, no service charge (PAN-registered only). A price change applies only to new orders; open orders keep the price they were placed at.

**Starting menu data** (from the current printed menu)

| Category | Items (Rs) |
| --- | --- |
| Food | Keema Noodle: Buff 200, Chicken 200; Current Sukuti 200; Thukpa: Veg 140, Buff 180, Pork 200, Chicken 200; Momo: Veg 140, Buff 180, Pork 200, Chicken 220; Chowmein: Veg 140, Buff 180, Pork 200, Chicken 200; Kothey Momo: Veg 170, Buff 210, Pork 230, Chicken 250 |
| Snacks | Chatpate 100; Panipuri 100; Fulki 110; Special Sukuti Laphing 110; Laphing (sukkha): Chauchau 70, Chips 80, Mix 90, add-on Jhol +10 |
| Hot drinks | Tea: Black 30, Milk 40, Lemon 35; Hot Lemon with Honey 120 |
| Cold drinks | Iced Tea: Peach 150, Lemon 150, Apple 160; Lemonade 120; Mint Lemonade 140; Coke / Sprite / Fanta 85 |
| Mocktails | Virgin Mojito 160; Shirley Temple 180; Blue Lagoon 180; Sunrise 200; Ocean Breeze 200 |
| New arrivals | Khimbo Noods & Balls 290; Khimbo Creamy Noodles 220 (+40 chicken); Cheesy Ring Sadeko 120 |

Chauchau, Chips and Mix on the printed menu are the three Laphing variants, not separate snacks. With Jhol they cost Rs 80, 90 and 100.

## Ordering flows

Orders arrive through three channels: dine-in by table QR, takeaway online, and staff entering orders for either type. Delivery is not offered, but the order model should allow adding it later.

### Dine-in by table QR (guest)

1. Each table has its own printed QR code that opens the order page with the table pre-filled.
2. If the “table must be occupied” guard is on and staff have not marked the table occupied, the page says “Please ask our staff to seat you” and ordering is blocked.
3. Guest picks dishes, variants, add-ons and notes. No name, phone or login is needed.
4. Guest submits and sees an order number and a summary. Payment is not taken at this point unless the guest chooses to pay online (see Billing).
5. If the “staff must accept” guard is on, the order waits for front staff to accept it before the kitchen sees it.
6. The guest can scan again and order more rounds; each round is added to the same table’s running bill.

### Online takeaway (guest)

1. Available only during opening hours (default 11 AM to 8 PM, editable) and when online orders are not paused. There is no earlier last-order cutoff.
2. Guest builds a cart, then enters name and phone number (typed, no OTP, no email).
3. Guest picks a pickup time: “as soon as possible” or a later time the same day within opening hours.
4. Checkout shows a clear “No cancellations or refunds” notice.
5. Guest pays by scanning the cafe’s Fonepay merchant QR (NIC Asia) shown at checkout, then uploads a screenshot of the payment.
6. Front staff check the payment in the Fonepay merchant app and tap Confirm payment. Only then does the order reach the kitchen. Staff can reject a payment that never arrived.
7. Unpaid orders (no screenshot) expire automatically after a short time.
8. Guest sees an order number to show at pickup. No SMS or status page; staff hand over the order in person.

Later upgrade: a Fonepay dynamic QR that confirms payment automatically, removing the screenshot and manual check.

### Staff-entered orders (front staff or admin)

- **Dine-in:** staff pick the table on the floor map and add dishes. Staff orders skip the Accept step and go straight to the kitchen.
- **Takeaway (walk-in or phone):** staff enter a name (and phone if given) and optional pickup time. Payment can be taken now or at pickup at the counter.
- **Back-entered paper orders (admin):** after an internet outage, the admin re-enters paper orders with their original date, time, items and payment method so reports stay correct. These skip the kitchen and are marked as back-entered in the log.

### Order number and confirmation

Every order gets a short, readable number (for example #A27) shown to the guest and on all staff screens. Customers get no other notifications.

## Order lifecycle and kitchen screen

Each order moves through a few states, and each dish inside it is tracked on its own so the kitchen can send dishes out as they are ready. Nothing is printed: the kitchen works from a phone or tablet screen.

### Order states

| State | Set by | Meaning |
| --- | --- | --- |
| Waiting for acceptance | System | QR order placed, Accept guard is on. Shown on the front screen only. |
| Waiting for payment confirmation | System | Online takeaway with a Fonepay screenshot that staff have not confirmed yet. Not shown to kitchen. |
| Accepted / In kitchen | Front staff, or automatic | Visible on the kitchen screen. Staff-entered orders and confirmed takeaway orders start here. |
| Ready | System | All dishes marked Ready. |
| Served / Picked up | Front staff | Dishes delivered to table or handed to takeaway guest. |
| Paid / Closed | Front staff | Bill settled. A dine-in table can then be marked free. |
| Cancelled / Expired | Front staff, or automatic for unpaid takeaway | See Cancellations. |

### Dish states (inside an order)

New, then Preparing, then Ready (kitchen taps each), then Served (front staff). A dish can be removed by front staff at any point.

### Front screen

- Live list of incoming orders with a sound alert for each new QR or online order.
- Accept or reject buttons for QR orders when the Accept guard is on.
- Payment screenshots waiting for confirmation, with Confirm and Reject buttons.
- “Ready to serve” list of dishes the kitchen marked Ready, with table number or takeaway name.

### Kitchen screen

- Shows only accepted orders, oldest first, each with order number, table or “Takeaway + pickup time”, dishes, variants, add-ons and notes.
- Sound alert when a new order arrives.
- Large tap targets for Preparing and Ready per dish, usable on a phone.
- Sold-out toggle so cooks can mark a dish or variant sold out themselves.
- Later rounds from the same table appear as a new ticket labelled with the table.
- Removed or cancelled dishes are clearly shown as cancelled so the cook stops making them.
- Scheduled takeaway orders appear right away, labelled with their pickup time.

## Table management and floor map

Staff manage 12 tables (10 inside, 2 outside) on a visual floor map. The map is a 6-column (a to f) by 7-row (1 to 7) grid, with positions written in chess notation.

**Starting layout**

| Row | a | b | c | d | e | f |
| --- | --- | --- | --- | --- | --- | --- |
| 7 |  |  |  | Outside 1 |  | Outside 2 |
| 6 |  |  |  |  |  |  |
| 5 | T3 |  | T7 | T8 | T9 | T10 |
| 4 |  |  |  |  |  |  |
| 3 | T2 |  |  | T4 |  | T6 |
| 2 |  |  |  |  |  |  |
| 1 | T1 |  |  |  |  | T5 |

a1 is the bottom-left corner, as on a chessboard; the outside tables sit along the top row.

**Each table tile shows** its name and status at a glance: Free, Occupied, Has new order, Food ready, Bill requested / unpaid. Tapping a table opens its running order and bill.

**Staff actions**

- Mark a table occupied (unlocks its QR when that guard is on) and free again after payment.
- Add an order for the table.
- Move a running order to another table (for example a group changes seats).
- View the running bill and go to billing.

**Admin actions:** add, rename, delete and move tables on the grid, and print or download each table’s QR code. Grid size may need to grow if the cafe expands.

**Not included:** joining tables (a big group is logged on one table) and reservations (walk-in only).

## Billing, payments and receipts

Dine-in guests pay after eating, at the front counter or online; takeaway guests ordering online must prepay. There is no printer, so the bill is shown on screen and the receipt is digital.

**Payment methods**

| Method | Where | Used for |
| --- | --- | --- |
| Fonepay merchant QR (NIC Asia), screenshot + staff confirm | Guest’s phone while ordering | Required for online takeaway; optional for dine-in QR orders |
| Cash | Counter | Dine-in, staff-entered takeaway |
| Fonepay QR scanned at the counter | Counter | Dine-in, staff-entered takeaway |

Staff record which method was used so reports can split cash from QR/online. For now the cafe has a static Fonepay merchant QR only, so online payments are confirmed by staff from the guest’s screenshot. A Fonepay dynamic QR with automatic confirmation is a later upgrade.

**Bill**

- A dine-in table has one running bill that collects every round until it is paid.
- The bill lists dishes, variants, add-ons, any automatic discount, any manual discount, and the total. No VAT or service charge lines.
- Online-paid amounts are already deducted, so the counter only collects what remains.

**Split bill**

- By dish: each person pays for the dishes they pick.
- Equally: total divided by a number of people.
- Custom amounts: staff type how much each part pays.
- Each part can be paid with a different method.

**Mixed payment:** one bill or part can be paid partly cash and partly QR (for example Rs 300 cash + Rs 240 QR).

**Digital receipt:** after payment the screen shows a receipt QR. The guest scans it to view or download the receipt on their phone. The receipt page also links to private feedback. It shows cafe name, logo, PAN number, order number, date and time, items, discounts, total and payment method(s).

## Discounts and cancellations

Discounts come from scheduled rules the admin sets up, plus manual discounts staff give at billing. Customers cannot cancel; only front staff can, and money is never refunded.

### Scheduled discount rules

- Each rule has: name, percentage, day(s) of the week, optional time window, and scope (whole menu or selected dishes).
- Rules apply automatically on every channel: table QR, online takeaway and staff-entered orders.
- The admin can edit, pause or delete any rule.
- Rule in place at launch: **10% off the whole menu every Sunday.**
- When two rules overlap on a dish, the bigger discount applies; they do not stack.
- A rule is judged by the time the order was placed, not when it is paid (for scheduled takeaway, the time the order is placed).
- No coupon codes for now.

### Manual discounts

- Front staff can apply a discount at billing, as a percentage or an amount, on the whole bill or a single dish, or mark a dish free.
- No approval and no reason required, but each one is logged with the staff name.
- Loyalty stays on the physical stamp card (free drink and food on the 10th visit). Staff redeem it with “mark dish free” or a manual discount.

### Cancellations

- Customers cannot cancel or edit an order once placed.
- Front staff can cancel a whole order or remove single dishes at any stage, even after the kitchen has started.
- No refunds, ever. A prepaid takeaway that is cancelled or not picked up is not refunded. The checkout notice says this.
- Every cancellation and removal is logged (who, when, what, amount) and visible to the admin. Staff can add an optional reason.

## Admin: settings, reports, feedback and staff

The owner controls the business rules from a settings screen and sees results in two simple reports. Feedback and the audit log are private to the owner.

### Settings

| Setting | Default | Notes |
| --- | --- | --- |
| Opening hours | 11 AM to 8 PM, every day | Per day of week; drives the homepage and when online takeaway is open |
| Pause online orders | Off | One-tap switch for busy times, holidays and closed days; stops online takeaway only (table QR keeps working) and shows a notice on the site |
| QR guard: table must be occupied | On | Table QR only works after staff mark the table occupied |
| QR guard: staff must accept | On | QR orders wait for front staff before reaching the kitchen |
| Fonepay payment QR | Cafe’s NIC Asia merchant QR | Image shown at online checkout |
| Unpaid order expiry | Short time, e.g. 15 minutes | Online takeaway orders with no payment screenshot are cancelled automatically |
| Discount rules | Sunday 10% | See Discounts |
| Cafe details | From menu | Name, logo, PAN, address, phone, email, social links |

The two QR guards are independent, so the admin can run both, either one, or none.

### Reports

Reports are visible to the owner/admin only.

- **Sales totals** for today or any date range, split into Cash and QR/online (mixed payments split by the amount paid each way). Includes back-entered paper orders.
- **Best and worst selling dishes** for a date range, ranked by quantity sold.
- Nothing else for now and no export.

### Customer feedback

- Guests leave a 1 to 5 star rating and an optional comment, reached from the digital receipt QR.
- Only the admin can see feedback, linked to the order where possible. It is never shown publicly.

### Staff accounts and audit log

- The admin creates staff accounts, sets each role (Admin, Front, Kitchen), resets passwords and disables accounts of staff who leave.
- Logged with staff name and time: order taken, order accepted or rejected, dish removed, order cancelled, order moved between tables, discount applied, payment recorded, back-entered order, sold-out changes and settings changes.
- The admin can browse and filter the log by date, staff member and action.

## Non-functional requirements

- **Mobile-first everywhere.** Guests order on phones; staff run the admin, front and kitchen screens on phones and tablets. Big tap targets, readable in a busy kitchen.
- **Real-time.** New orders, accepts, Ready marks and table status appear on other staff screens within a few seconds, without refreshing.
- **English only** for the site and admin.
- **Brand:** logo, orange #f48f27, blue #466695, white. Friendly, food-first look that works without dish photos.
- **Fast on Nepali mobile data:** menu and order pages load quickly on a mid-range phone over 4G; images are compressed.
- **No offline mode.** During an outage staff use pen and paper and the admin back-enters orders later.
- **No hardware:** no KOT printer, no receipt printer, no cash drawer integration.
- **Security and privacy:** staff areas need login; guest phone numbers are visible only to staff; payment screenshots are visible only to staff and the site never stores card or wallet details.
- **Reliability:** order and payment records are never lost; daily backups.
- **SEO and sharing:** cafe name, hours, location and menu are readable by search engines and show a nice preview when shared on social media.
- **Room to grow:** delivery, coupons, Nepali language and printers can be added later without rebuilding.

## Edge cases and real-life scenarios

These are the everyday situations the system must handle, with the handling the owner agreed.

| Scenario | Handling |
| --- | --- |
| Someone scans a table QR from home or outside the cafe | Blocked unless staff marked that table occupied; staff must also Accept the order |
| Guest scans the QR of a table they are not sitting at | Order shows that table number; front staff reject it or move it to the right table |
| Prank or duplicate QR order slips through | Front staff reject it at Accept; if already accepted, cancel it (logged) |
| Table orders a second or third round | Added to the same running bill; kitchen gets a new ticket for the table |
| Group moves to another table mid-meal | Staff move the running order; the old table becomes free |
| Large group needs two tables | Logged on one table; no joining |
| A dish runs out mid-service | Kitchen or front staff toggle sold-out; it greys out instantly for new orders. Orders already placed: staff remove the dish and tell the guest |
| Only one variant runs out (e.g. Pork Momo) | Sold-out on that variant only; the others stay orderable |
| Guest wants to change their order after placing | Customers cannot edit; they ask staff, who remove dishes or add a new order |
| Kitchen already started a dish that gets cancelled | Staff can still remove it; kitchen screen marks it cancelled; no refund |
| Takeaway guest never uploads a payment screenshot | Order never reaches the kitchen and expires automatically |
| Screenshot uploaded but the money did not arrive in Fonepay | Staff reject the payment; the order does not go to the kitchen |
| Guest’s page closed after paying | Guest shows the Fonepay payment and their name at the counter; staff enter or confirm the order |
| Takeaway guest never picks up | No refund; staff mark it closed / not collected |
| Takeaway order placed near closing time | Allowed until closing (no early cutoff); kitchen decides if it can be made |
| Guest picks a pickup time later today | Order appears on the kitchen screen right away, labelled with the pickup time |
| Holiday or unexpectedly busy | Admin taps Pause online orders; site shows a notice; table QR dine-in still works |
| Sunday discount and a manual discount on the same bill | Sunday 10% applies first, manual discount on top of the reduced total |
| Order placed Saturday 7:59 PM, paid Sunday | Discount follows the time the order was placed, so no Sunday discount |
| Stamp-card 10th visit | Staff mark a drink and a food item free or apply a manual discount |
| Bill paid with part cash, part QR | Mixed payment; each amount counted in its report bucket |
| Friends split by dish, one pays cash, one pays QR | Split by dish, each part paid with its own method |
| Internet or power goes down | Paper orders; admin back-enters them later with original time and payment (they skip the kitchen screen) |
| Staff member leaves | Admin disables the account; their past actions stay in the log |
| Staff forgets to free a table | Table stays occupied, so its QR still works; floor map flags tables occupied with a paid bill |
| Dine-in guest paid online, then orders more | The new round adds to the bill; the counter collects only the unpaid balance |
| Price changes on the menu | Applies to new orders only; open orders keep the price they were placed at |

## Out of scope and future ideas

These are deliberately left out of all phases for now. The design should leave room for the starred ones.

- Automatic online payment confirmation (Fonepay dynamic QR or a payment gateway) \*
- Delivery (own riders or third-party apps) \*
- Coupon or promo codes \*
- Digital loyalty program (the paper stamp card stays) \*
- Table reservations
- Nepali language \*
- KOT or receipt printers, cash drawer \*
- Inventory and stock counts (only a manual sold-out toggle)
- Customer accounts and logins
- SMS, WhatsApp or email notifications and a live order-status page
- Public reviews or ratings
- Joining tables
- Multiple branches
- VAT, service charge and IRD-compliant invoicing
- Offline mode
- Report export (Excel or PDF) and extra reports
- Gallery albums, video, Instagram feed
- Separate About and Contact pages
- Replacing the existing printed Menu QR

## Phased rollout

The proposal is three phases with no fixed dates: public site first, then the in-cafe staff system, then guest self-ordering and online payment. Staff tools come before guest ordering because QR and online orders need a working kitchen screen, table map and billing to land on, and it lets staff get used to the system with orders they enter themselves.

| Phase | What ships | Ready when |
| --- | --- | --- |
| 1. Public website | Home with full CMS, Menu page (variants, add-ons, tags, sold-out, no-photo layout), Gallery, menu management, admin login, domain khimbonoobowl.com.np live | Owner can update homepage, menu and gallery alone |
| 2. In-cafe operations | Staff accounts and roles, floor map and tables, staff-entered dine-in and takeaway orders, kitchen screen, order and dish states, billing with cash/QR, split bill, mixed payment, digital receipt, manual and scheduled discounts, cancellations, sales and best/worst reports, audit log, back-entering paper orders | Paper tickets are no longer needed on a normal day |
| 3. Guest self-ordering | Table QR ordering with both guards, online takeaway with pickup time, Fonepay QR payment with screenshot and staff confirmation, unpaid-order expiry, pause online orders, “no refunds” notice, private feedback from receipt | Guests order and pay from their phones without staff help |

Phase 3 uses the cafe’s existing static Fonepay merchant QR (NIC Asia), so no new payment signup is needed. Automatic confirmation through a Fonepay dynamic QR can follow once the cafe has one.

## Decisions confirmed after review

There are no open questions. The owner confirmed the points below on 17 December 2026, and they are already reflected in the sections above.

| Topic | Decision |
| --- | --- |
| Laphing | One dish with variants Chauchau 70, Chips 80, Mix 90 (sukkha); Jhol add-on +Rs 10 |
| Online payment | Static Fonepay merchant QR (NIC Asia); guest uploads a screenshot, staff confirm before the kitchen starts; dynamic QR later |
| Sold-out | Kitchen staff can toggle it, as well as front staff and admin |
| Scheduled takeaway | Appears on the kitchen screen right away, labelled with pickup time |
| Discount timing | Based on when the order was placed |
| Reports | Owner/admin only |
| Chicken dishes | A variant of each dish, no separate section |
| Floor map | a1 is the bottom-left corner; outside tables on the top row |
| Alerts | Sound alert on the front screen for new orders and on the kitchen screen for accepted orders |
| Dish tags | Optional Veg / Non-veg, New, Bestseller |
| Overlapping discounts | Do not stack; the bigger one wins |
| Best/worst sellers | Ranked by quantity sold |
| Receipt | Digital receipt shows the PAN number |
| Cancellation reason | Optional, not required |
| Pause online orders | Stops online takeaway only; table QR keeps working |
| Unpaid takeaway | Expires automatically |
| Staff-entered orders | Skip the Accept step |
| Back-entered paper orders | Skip the kitchen screen |
| Menu price changes | Apply to new orders only |
