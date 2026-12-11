MONOPOLY BOYZ CUSTOMS — CUSTOMER ORDER TRACKING + ADMIN SHOP TOOLS

FEATURES INCLUDED
1. ADMIN ORDER DASHBOARD
- View all customer orders and customer contact details.
- Search by order/customer/service and filter by status.
- Accept or decline requests; update status through New, Accepted, In progress, Preview Ready, Waiting for customer, Completed, Declined or Cancelled.
- Update payment status: Unpaid, Pending, Paid or Refunded.
- Upload finished artwork/previews to a customer's private order folder.

2. CUSTOMER ORDER TRACKING
- Customers see only their own order history.
- Order progress, payment status, uploaded reference images and finished previews appear in Account Settings.

3. ARTWORK UPLOADS
- Customers can upload multiple reference images with an order.
- Admin can upload a preview/final artwork file from the order card.
- Artwork is stored in a private Supabase Storage bucket. Signed links are generated for the logged-in customer/admin.

4. PAYMENTS
- Existing PayPal QR and Cash App checkout options remain available.
- Admin can record payment status against each order.
- Square card checkout remains marked COMING SOON because a real Square checkout URL/account setup is not included in the provided project.

5. PORTFOLIO
- Portfolio artwork is presented as a horizontal swipe/scroll gallery with descriptions and price/quote labels.
- A testimonial section is reserved for real customer reviews; no fake customer quotes are shown.

6. CUSTOMER NOTIFICATIONS
- Supabase database trigger creates an in-site notification when an order is received and when its status changes, including Preview Ready.
- Customers can refresh notifications from their account settings.
- Automated email/SMS delivery is not configured; this package provides in-site notifications only.

REQUIRED ONE-TIME DATABASE SETUP
1. Open the Supabase project connected to the website.
2. Go to SQL Editor > New query.
3. Open ORDER_HISTORY_SETUP.sql from this ZIP, copy the complete file and Run it.
4. This script creates/updates the order fields, private artwork bucket and policies, notifications, and service catalog.
5. Reload the website and sign in. The admin account must already have a verified admin role in public.mbc_profiles.

IMPORTANT
- These database-backed features will not work until the SQL setup is run successfully.
- Square checkout is not active; a real Square payment link/integration is still needed.
- Email/SMS notifications need a separate email/SMS provider and are not claimed as active.
- Never put a Supabase service-role/secret key in index.html. The site uses the public publishable key with Row Level Security.
