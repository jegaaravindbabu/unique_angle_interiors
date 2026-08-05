# Unique Angle — before you go live

The site is fully built and works now. These items use tasteful placeholders (marked in the code with a dotted underline / `pending` class) — replace them with confirmed facts before publishing.

## Must confirm (blocking)
- **Studio email** — currently `hello@uniqueanglearchitecture.com` on the Contact page. Set the real address.
- **Working hours** — currently `Mon–Sat · 10:00–19:00` on the Contact page.
- **Stats** on Home → Proof — years in practice (10+), projects delivered (120+), sq ft designed (2.5L) are placeholders. Use real figures or delete the tile.
- **Testimonials** — the three quotes on Home are samples. Replace with real, permissioned client quotes, or remove.
- **Google rating** — "5.0 · 92 ratings" cites Justdial. Verify the current figure before publishing; only keep `AggregateRating` schema if accurate.

## Wire up the form (5 min)
1. Create a free key at web3forms.com (enter your studio email).
2. In `index.html` and `contact.html`, replace `data-access-key="YOUR_WEB3FORMS_KEY"` with your key.
3. Send a test enquiry and confirm it lands in the inbox.

## Nice to add
- **More projects** — the grid reads from `assets/data/projects.json`. Add a project by dropping a `01-...-card.webp` + `01-...-full.webp` in a new folder under `assets/images/projects/` and adding one object to the JSON. No HTML editing.
- **Instagram handle** — add the footer link once confirmed.
- **Domain** — canonical/OG URLs use `uniqueanglearchitecture.com`. Update if the domain differs (find-and-replace across the 3 HTML files + sitemap.xml + robots.txt).

## Deploy
Drag the `website/` folder onto Netlify / Vercel / Cloudflare Pages (free, HTTPS, CDN). Then submit `sitemap.xml` to Google Search Console and add the URL to the Google Business Profile.

## What's already handled
Responsive 320–1920px · neon dark theme with the glowing 22.5° signature line · filterable projects · keyboard-accessible lightbox (arrows / Esc, focus trapped) · form validation · lazy-loaded map · WebP images (~0.9 MB) · click-to-play video · LocalBusiness schema on every page · sitemap + robots · AAA text contrast · reduced-motion respected · works with JavaScript disabled.
