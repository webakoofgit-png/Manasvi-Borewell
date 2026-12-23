# MANASVI INFRA ENGINEERING

Use Node 22.12+ or 24. Install dependencies with `npm ci`. Run `npm run dev` for local editing, `npm run check` for lint, tests and the production build, then `npm start` for http://127.0.0.1:4279. Rebuild after changes. The build generates static HTML for every page, legacy redirects, a 404 page and robots.txt.

## Deployment

Deploy the project on a Node host with persistent storage. Run `npm ci`, `npm run build` and `npm start` from the project root. Configure HTTPS on the host. Set runtime HOST and PORT if needed. The default bind address is 127.0.0.1. The Node server handles existing assets, page paths, old .html redirects and POST /api/enquiries. Use a single server instance with a persistent writable LEAD_DIR outside the project. A proxy shares the built-in 30 requests per minute limit across clients on the same upstream socket address. Configure rate limits at the edge when scaling.

All forms including dev and preview save direct submissions to enquiries.jsonl in LEAD_DIR, defaulting to .manasvi-borewell in the server user's home directory. Set LEAD_DIR in the process environment, not the Vite file. Read the file privately on the server for follow-up. Restrict access, arrange backups and remove records once no longer needed. Production email notifications are optional. Development and preview never send alerts. WhatsApp actions never submit to the server. Keep test records separate by using a temporary LEAD_DIR.

For static-only hosting set VITE_STATIC_ONLY=true before building, configure WhatsApp or phone and deploy dist. Enable directory index files, 404.html and legacy redirects as listed in dist/_redirects. Static-only builds omit direct submissions. Do not deploy only dist with direct submissions enabled.

Run `npm run enquiries` on the server with the same LEAD_DIR to see the latest 20 records, newest first. This prints private contact details, so use a private terminal.

## Public configuration

Copy .env.example to .env.local. Use international digits only for VITE_PHONE and VITE_WHATSAPP. Set VITE_SITE_URL to the site's HTTPS origin without a path for sitemap.xml, canonical links and absolute social URLs. The build also recognizes SITE_URL, RENDER_EXTERNAL_URL or VERCEL_PROJECT_PRODUCTION_URL in that order. Set REQUIRE_SITE_URL=true in the release environment to prevent publishing without an origin. Without a domain, local builds use relative canonical links and omit the sitemap and absolute social tags. Restart the Node server after each build to refresh compressed responses. Both actions default to the first business phone. Confirm the WhatsApp recipient before launch. Rebuild after editing. Never put secrets in public configuration.

Edit src/business.json with verified details. Use HTTPS for mapsUrl and profileUrl. Adding an address enables LocalBusiness markup. Each entry in areas needs name, a unique slug beginning with area-, and details describing local coverage. Each approved review needs author and text. These generate location pages and published testimonials. Private feedback is never published automatically.

Edit src/content.json for guides and services. Each projects.scenes entry links a service slug and photo filename in public/assets. Replace illustrations only with approved photos and update the alt text, project description and illustration flag. Update projects.description and the machinery caption if replacing those illustrations.

The site pushes page_view, call_click, whatsapp_open and enquiry_saved events to window.dataLayer with the page or enquiry type. Connect an analytics container separately if desired. No analytics provider is loaded by default.

## Enquiry email alerts

Set SMTP_HOST, SMTP_USER and SMTP_PASS in the Node host's runtime environment. SMTP_PORT defaults to 465 with implicit TLS. Other ports use mandatory STARTTLS. SMTP_FROM defaults to SMTP_USER and LEAD_EMAIL defaults to the business inbox in src/business.json. Use an authorized sender and a private recipient. Never prefix these variables with VITE_ or put credentials in the repository.

The production server saves each submission before attempting email delivery. If sending fails, it logs the timestamp without contact details. Check the saved records with npm run enquiries after a failure. There is no automatic retry. With SMTP settings absent, only local storage is enabled. Verify delivery with a controlled submission after deployment. Static-only and WhatsApp actions do not trigger mail.
