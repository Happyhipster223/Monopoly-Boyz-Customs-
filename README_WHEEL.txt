MONEY CUSTOM WHEEL SETUP

1. Open Supabase project xzujitncldfhziusbfqz.
2. Go to SQL Editor > New query.
3. Run the existing ADMIN_SETUP.sql first if it has not already been run.
4. Open the updated MONEY_CUSTOM_WHEEL_SETUP.sql, copy all SQL, paste into SQL Editor, and Run again. It replaces the wheel RPC with the updated six-prize odds and mapping; existing customer spin counts remain in place.
5. Deploy all files from this ZIP to your website host (Render).

HOW THE WHEEL WORKS
- Each customer account receives 3 welcome spins, automatically tracked in Supabase.
- After welcome spins are used, the account gets 1 spin every 24 hours.
- A '1 Free Spin' prize adds a bonus spin.
- Prize selection and eligibility are checked in PostgreSQL, not trusted to the browser.
- The Mega Win (2 custom designs) has a 0.1% chance per spin. Updated odds: 15% Free Banner, 15% 15% Off, 15% $5 Off, 19.9% bonus spin, 0.1% Mega Win, and 35% Win Nothing. That means customers have a 65% chance of receiving a prize and a 35% chance of landing on Win Nothing.
- The wheel has six matching slices: Free Banner, 15% Off, $5 Off, 1 Free Spin, Mega Win, and Win Nothing.
- Win Nothing awards no discount or bonus spin.
- The browser uses an exact prize-to-slice map; unknown database rewards are rejected rather than mapped to the wrong slice.
- The wheel's spin animation displays the prize already selected by the database.
- The homepage hero now displays the main Monopoly Boyz Customs logo.
- Customer Settings includes password updates; Admin Settings is visible only to an authenticated admin.

IMPORTANT
- Do not add a Supabase service-role/secret key to the website.
- The public publishable key already present in index.html is intended for browser use.
- The wheel will remain unavailable until MONEY_CUSTOM_WHEEL_SETUP.sql is run in Supabase.


MONEY CUSTOM WHEEL — PAYPAL SPIN PACKAGES

Package: 3 additional spins for $1.99 USD.
Checkout: PayPal Business through the paypal-wheel-spins Supabase Edge Function.
Credit rule: spins are added only after the Edge Function verifies PayPal's completed capture, USD currency, exact $1.99 amount, purchase reference, and signed-in customer identity.
Storage: purchases are recorded in mbc_wheel_spin_purchases with unique PayPal order and capture IDs. A locked database RPC credits the 3 spins atomically and idempotently.
Security: no service-role key is sent to the browser; customers have no direct table permissions. The Edge Function requires a valid Supabase user JWT and uses server-side PayPal credentials.

The existing 3 welcome spins, 24-hour daily free-spin schedule, and wheel prize rules are unchanged. Purchased spins appear in the customer's Bonus spins balance.

For a fresh project, run MONEY_CUSTOM_WHEEL_SETUP.sql, then WHEEL_PAYPAL_SPINS_SETUP.sql. Deploy the paypal-wheel-spins Edge Function. The production database migration and Edge Function have already been applied to the configured project.
