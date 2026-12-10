# Supabase setup — Monopoly Boyz Customs

This project is currently a static HTML site. Supabase will provide hosted authentication and the database; the website still needs the project's public URL and anon/publishable key before it can connect.

## No-cost setup

1. Create a Supabase account and a new project at https://supabase.com/dashboard.
2. Choose the Free plan and a strong database password. Save the password privately.
3. Open **SQL Editor** in the new project, choose a new query, paste the contents of `supabase/schema.sql`, and run it.
4. Open **Project Settings → API** (or **Connect**) and copy:
   - Project URL
   - Publishable key (or legacy anon public key)
5. Send those two public values to the site developer so the browser integration can be configured. Do not send the database password, secret API key, or service_role key in chat or in website files.

## Important security notes

- The schema uses Row Level Security so customers can read only their own orders, membership and reward history.
- A customer can submit a new order request, but cannot set its paid status, price, discount or rewards.
- Shop-admin privileges are based on a trusted `app_metadata.role = "admin"` JWT claim. Never put admin privileges in editable user metadata.
- The shop owner/admin claim must be assigned through a trusted Supabase server-side process. Do not expose a service_role key in the static website.
- Cash App and PayPal remain manual payment methods. Mark an order paid only after confirming payment in the relevant account.
- The $2.99 VIP membership is tracked by the shop; this schema does not create automatic recurring billing or charge customers.

## Shop rules to implement in the website/admin workflow

- Active VIP membership: 10% off eligible items.
- Qualifying order of 2 cover arts / custom artwork: additional 5% off eligible items.
- Discounts stack as agreed, up to the stated combined 15% for eligible items.
- Each completed, paid order earns one giveaway entry.
- Five completed, paid orders earn one free banner or shop-approved custom artwork gift.
- The admin must confirm eligibility and record the reward; do not let browser code award itself discounts or gifts.

## Current state

The schema is a database foundation, not a live account system until a Supabase project is created and its public connection values are configured in the site. The current email-based order form remains available until the authenticated order flow is integrated and tested.
