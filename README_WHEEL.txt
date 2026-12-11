MONEY CUSTOM WHEEL SETUP

1. Open Supabase project xzujitncldfhziusbfqz.
2. Go to SQL Editor > New query.
3. Run the existing ADMIN_SETUP.sql first if it has not already been run.
4. Open MONEY_CUSTOM_WHEEL_SETUP.sql, copy all SQL, paste into SQL Editor, and Run.
5. Deploy all files from this ZIP to your website host (Render).

HOW THE WHEEL WORKS
- Each customer account receives 3 welcome spins, automatically tracked in Supabase.
- After welcome spins are used, the account gets 1 spin every 24 hours.
- A '1 Free Spin' prize adds a bonus spin.
- Prize selection and eligibility are checked in PostgreSQL, not trusted to the browser.
- The Mega Win (2 custom designs) has a 0.1% chance per spin in the supplied SQL.
- The wheel's spin animation displays the prize already selected by the database.

IMPORTANT
- Do not add a Supabase service-role/secret key to the website.
- The public publishable key already present in index.html is intended for browser use.
- The wheel will remain unavailable until MONEY_CUSTOM_WHEEL_SETUP.sql is run in Supabase.
