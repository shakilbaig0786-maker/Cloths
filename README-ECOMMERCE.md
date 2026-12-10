# MIRZA CLOTHS — Fashion Store + Admin Studio

This package upgrades the uploaded Mirza Cloths website into a ready-to-wear fashion storefront with a content-managed catalogue, admin studio, WhatsApp ordering and a direct UPI payment integration scaffold.

## What's included

- Separate standalone Home, Shop, Dresses, Collections, Motion Studio, Our Story and Contact pages with top navigation.
- Responsive fashion storefront with category browsing, product filters, sorting, product detail modal, sizes/colours, bag/cart and checkout details.
- INR pricing, sale prices, stock quantities and multiple product images.
- WhatsApp order handoff and direct UPI Standard Checkout integration through secure Supabase Edge Functions.
- Admin Studio (`admin.html`) for products, image uploads, categories, hero/campaign images and copy, store settings, orders, editable navigation links, a no-code custom page builder and uploaded video templates.
- Motion Studio: upload a blank MP4/WebM clip, select a product/transparent garment image, position and scale the overlay, preview and export a composited WebM in supported browsers.
- Supabase SQL schema, Row Level Security policies, public product media bucket policies, and three Edge Functions.
- Local Preview mode in the admin. Local Preview data is stored only in that browser and is not a production admin system.
- Original uploaded brand/reference images retained in `assets/` for visual reference.


## Continuous Shop navigation and product publishing

The Dresses and Collections navigation links now open the existing `shop.html` catalogue
(with a category filter where applicable), rather than sending shoppers to separate
category pages. The existing visual theme and product-card styling are retained.

For live product publishing, do not use **OPEN LOCAL PREVIEW**. Sign in through Supabase
Auth with an account whose trusted `app_metadata` contains `role: admin`. Run the full
`supabase/schema.sql` in the correct Supabase project so the `products` table, `product-media`
storage bucket and their row/storage policies exist. Then sign out and sign in again to
refresh the admin token. Local Preview data is browser-only and does not sync to the live
website or other devices.

## Start a local preview

1. Unzip the package.
2. Open `mirza_launch_fixed/index.html` using a local static server (recommended) or your hosting preview.
3. Open `mirza_launch_fixed/admin.html` and choose **OPEN LOCAL PREVIEW**.
4. Add products, upload images, change prices and test the storefront in the same browser.

A static server can be started from this folder with Python:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000/mirza_launch_fixed/` and `/mirza_launch_fixed/admin.html`.

Local Preview uses browser localStorage. It is for design/content testing only; it does not sync across devices, protect admin access, store production orders, or process payments.

## Connect Supabase for production data

The previous package already contained `supabase-config.js` with a project URL and publishable/anon key. Confirm that these belong to the Supabase project you intend to use. Only the public publishable/anon key belongs in this browser file. Never put a service-role key or payment secret in frontend JavaScript.

1. Open the Supabase Dashboard for the correct project.
2. Go to SQL Editor and run `supabase/schema.sql` in full. It creates the product/category/order/settings tables, RLS policies and media bucket. The product inventory starts completely empty; it deliberately leaves the older custom-order `orders` table intact.
3. In Authentication, create your administrator user.
4. Assign the admin role in trusted `app_metadata` (not editable `user_metadata`). In SQL Editor, replacing the email below:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'YOUR-ADMIN-EMAIL';
```

5. Sign in at `/admin.html` using that email and password. Admin access requires the `app_metadata.role = admin` claim. Sign out and sign in again after assigning the role so the refreshed token contains the claim.
6. The `product-media` Storage bucket is created by the SQL. Admins upload product and campaign photos there; the public storefront reads the public image URLs. Keep uploads to optimized JPG, WebP or PNG images (up to 10 MB each).
7. No demo products or stock quantities are inserted. Product inventory starts empty. Starter category names are inserted with no photos so you can begin adding your own garments.

## UPI ID and payment routing

The supplied UPI ID is saved as `918976138535@waicici` in the admin Store Settings. The Shop page includes a direct UPI app handoff button that saves a pending order (when Supabase is connected), then passes the order amount and merchant VPA in a UPI intent. Orders paid by direct UPI are recorded with payment method `upi_intent` and remain pending for admin verification. Do not treat a customer returning from a UPI app as proof of payment. The production recommendation is direct UPI Standard Checkout with UPI Intent/QR, with settlement configured in the payment provider merchant account. A raw UPI ID by itself cannot provide secure server-side payment confirmation or automatic order reconciliation. If you offer a direct UPI app handoff, keep the order pending until you verify the transaction in your bank/merchant app; never mark it paid from a browser button.

For web merchants, NPCI guidance calls for a prominent “Pay by any UPI app” flow and migration to UPI Intent/dynamic QR through an acquiring provider. direct UPI documentation says UPI Collect is deprecated from 28 February 2026 for most merchant use cases; use UPI Intent or QR instead. See NPCI and direct UPI links in the research notes at the end of this file.

## Enable direct UPI online payments

The site offers both WhatsApp and online checkout. WhatsApp checkout can be used after the Supabase order function is deployed. Online payment requires a direct UPI account and server-side secrets.

1. Create/activate a direct UPI account and obtain Test Mode API Key ID and Key Secret first.
2. Install and authenticate the Supabase CLI, link this project, and deploy these functions:

```bash
supabase functions deploy create-direct UPI-order
supabase functions deploy verify-direct UPI-payment
supabase functions deploy create-whatsapp-order
```

3. Set secrets on the Supabase project (never in `supabase-config.js`):

```bash
supabase secrets set direct UPI_KEY_ID=rzp_test_xxxxx direct UPI_KEY_SECRET=your_test_secret
```

`SUPABASE_URL` is available to Supabase Edge Functions. The functions accept the server-only `SUPABASE_SECRET_KEY` (preferred for the new key format) or the legacy `SUPABASE_SERVICE_ROLE_KEY` environment variable. Do not expose either secret key to the browser.

4. Test with direct UPI Test Mode credentials and test payment methods. Confirm that successful payment verification creates a `store_orders` row and reduces product stock.
5. Before going live, switch to Live Mode keys in Edge Function secrets, complete direct UPI account/KYC requirements, test refunds and failure cases, and set the real site URL/CORS policy for your deployment. Consider adding direct UPI webhooks for asynchronous payment reconciliation.

The browser only receives the public direct UPI Key ID. The server recalculates totals from current database prices, creates the gateway order, verifies the HMAC signature and checks the captured payment before writing a paid order. Never trust the client-submitted price.

## Deploy the website

Upload the contents of `mirza_launch_fixed/` to your static host (Netlify, Cloudflare Pages, Vercel static hosting or your existing host). Preserve the `assets/` and `supabase/` folders. Make sure `index.html`, `admin.html`, `style.css`, `store.js`, `admin.css`, `admin.js` and `supabase-config.js` are at the same path level. Use HTTPS in production.

## Visual direction and animation

The implementation takes cues from the supplied fashion references and the three short video references: suspended apparel/rack presentation, a clean interactive clothing showcase, and overlapping stacked product cards. The store uses a cinematic hero image with timed crossfades/slow zoom, category imagery, staggered product-card reveals, layered editorial/campaign imagery, ticker motion, hover zoom and quick-add/product detail interactions. Product and campaign photos are replaceable through the admin; the motion is attached to the layout rather than baked into the photos.

Animations respect `prefers-reduced-motion`. The implementation uses lightweight CSS transforms/opacity and native browser behavior rather than shipping a heavy 3D engine. It does not yet include true 3D cloth simulation, a drag-rotatable 3D garment model, or video-rendered garment animation; those require purpose-shot multi-angle/model assets or a 3D garment viewer.

## Before launch checklist

- Add your first real products and stock quantities from Admin Studio.
- Upload real product photography (front, back, detail and on-model views) and banner photography.
- Confirm product names, prices, sizes, colour variants, taxes, shipping thresholds and return policy.
- Confirm WhatsApp number and support email in Admin Settings.
- Configure Supabase admin role, RLS and Storage; test as both anonymous shopper and admin.
- Configure direct UPI Test Mode, then Live Mode; test success, cancellation, failure and stock updates.
- Add your actual delivery zones, shipping charges, GST/tax treatment and legal pages before launch.
- Review privacy, terms, returns/refunds and customer data retention with appropriate local advice.

## Important production notes

- This is a deployable source package, not a hosted/live website. It has not been connected to your hosting account or a direct UPI merchant account from this chat.
- The existing Supabase URL/key are carried forward from the uploaded package; verify project ownership and environment before deploying.
- Local Preview mode is intentionally not secure and must not be used for real customer or payment data.
- The catalogue starts empty; no illustrative products or prices are preloaded.
- The current storefront is a catalogue + checkout starter. Add your confirmed GST invoices, shipping label workflow, email/SMS notifications, cancellation/refund handling and webhook reconciliation before scaling.


## Admin-managed navigation and motion templates

- Open Admin Studio → Pages & Nav to create, edit, publish/unpublish and delete custom pages without code, and add their links to the shared top navigation. Each custom page is rendered as a standalone page route (`page.html?slug=...`), not appended to the homepage. Add text, image, video/animation and product-grid sections, reorder navigation links, and hide links when needed. Built-in Home, Shop, Dresses, Collections, Motion Studio, Our Story and Contact destinations are also separate pages.
- Open Admin Studio → Video Templates to upload a blank MP4/WebM ghost/mannequin/rack clip, select a product, add a transparent garment cut-out, position/scale/rotate it, save and publish the template to `lookbook.html` (Motion Studio). The effect is a 2D overlay, not automatic AI garment fitting or true 3D cloth simulation.
- The browser export button renders the video plus product-image overlay to WebM where MediaRecorder is supported. This is 2D image compositing; it does not reshape fabric, generate realistic folds, or automatically dress a moving model. For realistic virtual try-on, use a dedicated garment try-on/3D pipeline and licensed model assets.
- Uploaded large videos should be optimized (short duration, 720p/1080p, H.264 MP4) and hosted in object storage/CDN. Check your Supabase Storage limits before uploading large clips.

## Payment and UPI research (checked 10 December 2026)

- NPCI UPI FAQ: merchants enable UPI by partnering with an acquiring bank; UPI can be integrated through QR, Intent, application-based and Collect modes: https://www.npci.org.in/what-we-do/upi/faqs
- NPCI merchant guidance says “Pay by any UPI app” should be prominent and online merchants should use Intent/dynamic QR through an acquirer: https://www.npci.org.in/uploads/UPI_OC_190_FY_23_24_Reiteration_of_compliance_to_OC_163_OC_163_A_and_OC_100_f3f20e12b6.pdf
- direct UPI docs state UPI Collect is deprecated effective 28 February 2026 for most merchant use cases; new integrations should use UPI Intent or QR: https://github.com/direct UPI/markdown-docs/blob/master/payments/payment-gateway/web-integration/custom/payment-methods.md
- direct UPI payment verification requires server-side signature verification before treating the payment as authentic: https://d6xcmfyh68wv8.cloudfront.net/docs/payments/payment-gateway/web-integration/standard/build-integration/


## Empty catalogue and your own creative assets

The product table and Local Preview product list start empty. No third-party model or stock product photos are preloaded into the storefront. Upload your own clothing photos, transparent garment cut-outs, blank ghost/mannequin videos, banners and custom page media from Admin Studio. The included `assets/reference-*.jpg` files are the visual references you supplied, not live product inventory.

For direct UPI, the configured beneficiary is `918976138535@waicici`. This launches a UPI intent and records a pending order when the Supabase function is deployed. The store cannot independently confirm a bank transfer from the UPI ID alone. Verify the transaction in your bank/merchant app and update the order's payment status through your secure operations process. direct UPI checkout is the recommended automated online payment path.



## Direct UPI details
Direct UPI payment handoff is configured for `918976138535@waicici`. A UPI app handoff does not prove payment or automatically confirm settlement; verify the transaction in your merchant/bank app or use the configured direct UPI checkout for server-verified payment status.


DIRECT UPI PAYMENT (NO PAYMENT GATEWAY)
---------------------------------------
The checkout has one payment method: direct UPI to 918976138535@waicici.
Customers receive an amount-specific UPI QR and an Open UPI App link. On mobile,
the link can hand off to an installed UPI app; on desktop, customers scan the QR
using their phone. No Razorpay account, API key, or gateway setup is required.
UPI transfers settle to the supplied UPI ID. The site cannot independently verify
a bank transfer from a static UPI ID, so orders remain pending until the store
owner checks the bank/UPI receipt and confirms payment. Supabase SQL can be run
when the backend is ready; until then, checkout can still launch the UPI intent,
but pending order persistence requires the Supabase order endpoint.
The storefront, product pages, cart, and admin panel are responsive for mobile,
tablet, and desktop. PWA installation is supported over HTTPS.
