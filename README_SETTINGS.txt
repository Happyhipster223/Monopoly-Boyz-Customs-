MONOPOLY BOYZ CUSTOMS — SEPARATE SETTINGS PAGES

CUSTOMER SETTINGS
- Sign in, then use Settings in the navigation or Open my settings from Account.
- The separate #customer-settings-page includes profile name/email editing, password change with confirmation, sign-out, device-saved preferences, and account verification/ID checks.
- Email changes may require confirmation from the new email inbox.
- Preferences are stored in that browser/device only. They do not send notifications until a notification service is connected.
- Order history is available in the separate Order History panel. Orders are stored in Supabase after the one-time ORDER_HISTORY_SETUP.sql is run. Digital artwork orders do not collect shipping addresses.

ADMIN SETTINGS
- The separate #admin-settings page is shown only after Supabase confirms the signed-in account has role='admin' in mbc_profiles.
- Includes admin password change, sign-out, shop information, and system/access checks.
- The Admin Dashboard includes an order manager with search, status filtering and status updates. Run ORDER_HISTORY_SETUP.sql once to create its table and access policies.
- The public website does not contain an admin control to change wheel odds or reward rules. Those remain protected database-side functions.
- Shop information is shown read-only because a database-backed editable shop-settings table has not been created.

SECURITY
- Password changes use Supabase Auth updateUser from the authenticated session.
- Customer role/account data is not allowed to grant itself admin access. The admin role check remains database-backed.
- Never add a Supabase service-role/secret key to browser code.
