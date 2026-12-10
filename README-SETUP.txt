MIRZA CLOTHS — START HERE

This package now contains a fashion e-commerce storefront and admin studio.
Read README-ECOMMERCE.md for full installation, Supabase, direct UPI and deployment steps.

Quick preview:
1. Run a local static server from this folder (python -m http.server 8000).
2. Visit http://localhost:8000/index.html.
3. Visit http://localhost:8000/admin.html and choose OPEN LOCAL PREVIEW.

Local Preview is only for testing on one browser. Production use requires Supabase setup and  configured on the server.


LATEST ADMIN / PWA UPDATE
- Our Story page no longer shows a stock/reference photo by default. In Admin > Banners & UI, upload an optional Our Story photo or use REMOVE OUR STORY PHOTO.
- Product editor includes Selling Price and MRP, stock, sizes, colours, SKU, fabric, care and features. The storefront shows MRP as the crossed-out comparison price.
- Admin > Video Templates accepts either an MP4/WebM blank animation video OR a still blank animation photo, plus a selected product and transparent garment overlay. Photo templates receive a subtle motion treatment on Motion Studio. This is 2D overlay compositing, not automatic 3D garment simulation.
- PWA install support is included. Deploy the site over HTTPS (or localhost for testing), open it in a supported browser, and use INSTALL APP. On iPhone/iPad, use Share > Add to Home Screen.
- Run the updated supabase/schema.sql in Supabase SQL Editor to add the products.mrp column and public story-photo setting access. Product inventory remains empty until you add products.



PRODUCT DETAIL, LIVE PRODUCT WHEEL & CUSTOM CLOTHING
---------------------------------------------------
- Clicking a product card in Shop opens product.html?id=PRODUCT_ID.
- Product details show product gallery, selling price, MRP, discount, sizes, colours, stock, features, material and care information.
- The rotating MIRZA product wheel reads active products from Supabase (or local preview storage). Add products in Admin Studio; the wheel updates from the live catalogue.
- Customise is a separate navigation page for stitching, handwork, hand embroidery and machine embroidery enquiries. Requests open WhatsApp to the store team; customers can attach inspiration photos in the chat.
- Admin product editor includes MRP, fabric/material, care, SKU and features. Inventory starts empty; add your own products.
- Run supabase/schema.sql for the complete schema. If you already installed the earlier schema, run MIRZA_CLOTHS_PRODUCT_CUSTOMIZATION_MIGRATION.sql instead.
- The two newly supplied visual references are included under assets/ as design references only, not as product inventory images.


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


LATEST QUALITY FIXES
- Fixed the Shop search Enter key so it scrolls to the product grid instead of a missing element.
- Added Escape-key closing for the search, product modal, cart drawer, UPI modal and mobile navigation.
- Improved mobile navigation state for assistive technology and close-after-navigation behaviour.
- Improved small-screen product sizing, cart drawer spacing and UPI modal scrolling.
- Added visible keyboard focus styling and safer reduced-motion handling.
- Corrected local preview URLs to match this package's folder structure.
