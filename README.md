# AURELLE: restaurant website demo

## Run
Open `index.html`, or run `python3 -m http.server` here and visit http://localhost:8000.

## GitHub Pages
Push these files to a repository, then Settings → Pages → Deploy from a branch → `main` / root.

## Customize
Edit the CONFIGURATION block at the top of `script.js`. Story, chef and experience copy, SEO tags and hero image are in `index.html`.

## Connect services (`CONFIG.integrations`)
- Reservations: `reservationEndpoint` (HTTPS, accepts JSON POST), or `reservationUrl`, `reservationEmail`, `reservationPhone`.
- Ordering: `orderEndpoint`, `whatsapp` (digits with country code), `orderUrl`, `orderEmail`. An external URL does not receive the cart.
- The backend must revalidate all input, reprice orders, rate-limit, and allow your site's origin (CORS).
- Add a privacy notice and consent wording that meet the law where you deploy.

## Replace before launch (all fictional)
Name, copy, chef, menu, prices, dietary and allergen labels, hours, phone, email, address, social links, reviews, canonical URL.

## Not connected
Reservations, ordering, newsletter, map, social links.

## Images
Remote Unsplash links, **not verified**. Check that each loads, matches its dish and is licensed for your use. Preferably save copies to `assets/images/` and update the paths.

## Testing
JavaScript syntax check only. No browser, responsive, accessibility or performance testing yet.
Check: 320–1440px widths, keyboard use, cart sums, both forms, lightbox, reduced motion, Lighthouse.

## Known limitations
No separate contact endpoint, structured data, local images, favicon file or translations. Cart clears on reload.
