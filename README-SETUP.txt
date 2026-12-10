MIRZA CLOTHS — CUSTOM ORDER PWA

This website is a custom-clothing request app, not a fixed-price product shop.
Customers describe each garment, size, colour, quantity and design; add multiple
requests to My Order; review/remove requests; then send the full order to WhatsApp.
No product catalogue or product prices are displayed. Final pricing is confirmed
personally by Mirza Cloths. Customers provide their own cloth.

PWA INSTALLATION
1. Upload the contents of this folder to your Cloudflare Pages/Workers static site.
2. Serve the site over HTTPS (your workers.dev HTTPS address qualifies).
3. Open the website in Chrome on Android, use the browser menu, and choose
   Install app / Add to Home screen when offered.
4. The manifest, icons and service worker provide installable PWA behaviour.

ANDROID APP
The PWA installs on Android as an app. For a separately listed Google Play app,
a Trusted Web Activity / Android wrapper and Play Console release are still needed.
This ZIP does not itself publish an APK or Play Store listing.

ORDER STORAGE / ADMIN
The current My Order basket is saved locally in the customer's browser and then
sent to WhatsApp. It is not a shared server-side order database. A secure backend
is required for a central admin dashboard, shared customer orders, or order status
tracking. Do not put admin passwords or secret keys in front-end files.

WHATSAPP
Order messages open WhatsApp for +91 89761 38535. Customers should attach any
reference image manually in the WhatsApp chat after it opens.


CUSTOMER ACCOUNT PROFILE (NEW)
The My Account area lets a customer save/update their name, WhatsApp number and
optional email, and view up to 30 recent order handoffs on the same browser/device.
The saved contact details are added to the WhatsApp order message. The profile and
order history use browser localStorage: they do not sync between devices and are
not a secure login/account system. There is no password reset or server identity
verification. For real multi-device accounts, secure sign-in, cloud-synced order
history and admin management, connect a Cloudflare Worker backend with D1 and
proper server-side authentication before launch.

INTERACTION ANIMATIONS
Buttons, links, fields and style cards include subtle touch/click feedback. The
site respects the device's reduced-motion accessibility setting.


UPDATE NOTE
This revision improves profile form validation and storage error handling, and adds
animated mobile navigation open/close, staggered navigation links and selected-link
feedback. After deployment, close/reopen the installed PWA or refresh the website
to load the updated service-worker cache.

SUPABASE EDITION: See ../SUPABASE-SETUP.txt. Configure supabase-config.js before deployment.
