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
