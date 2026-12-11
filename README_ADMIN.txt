ADMIN ACCOUNT SETUP — MONOPOLY BOYZ CUSTOMS

The website is configured to show the Admin link only when the signed-in email is monopolykash0@gmail.com AND Supabase confirms that account's mbc_profiles.role is 'admin'. Email matching in the browser is only a display convenience; the database role is the authorization check. Customers cannot update their own role because the SQL creates only a SELECT-own-row policy and enables RLS.

ONE REQUIRED STEP:
1. Open Supabase Dashboard for project xzujitncldfhziusbfqz.
2. Open SQL Editor > New query.
3. Open ADMIN_SETUP.sql from this package, copy all its SQL, paste into the editor, and click Run.
4. Confirm the final query returns monopolykash0@gmail.com with role admin.
5. Deploy this ZIP's website files to Render.
6. Sign out of the site, then log back in using monopolykash0@gmail.com. The Admin link should appear.

IMPORTANT:
- Do not paste or publish a Supabase secret/service-role key in website code.
- This dashboard is an initial secure admin entry point. The existing order form sends requests by email (mailto); it does not save orders to a database, so a live order queue/status manager requires a separate database-backed order workflow.
- Existing accounts are backfilled by the SQL. If the email is not already registered in Supabase, create the account first, then rerun ADMIN_SETUP.sql.
