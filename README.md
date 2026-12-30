# Manasvi Infra Engineering

React and Vite generate public pages. Node.js and Express serve those pages, /admin, the JSON API and uploaded media. MySQL stores admin logins, session records, media locations, rate limits and customer enquiries. Nodemailer handles password setup and enquiry alerts.

## Deploy to Hostinger

Deploy from a clean source checkout. Exclude local environment files, output, .playwright-cli, database directories, keys, logs and node_modules from manual uploads. Build on the host with the final domain. Set REQUIRE_SITE_URL=true to reject builds missing a site URL.

1. Create a [Node.js web app](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/) with Express. Use Node 24, install with `npm ci`, build with `npm run build` and start with `npm start` (entry file `server.js`). Upload the project root including package-lock.json. The server needs the source content files, dependencies and generated dist folder. It listens on the supplied PORT.
2. Create a dedicated MySQL database and user. Import [hostinger/schema.sql](hostinger/schema.sql) using the hosting database manager. For existing databases, run the schema again to add site_services. Keep the generated .render directory alongside dist when running server.js. Use the database hostname, database name and username shown there. The application needs SELECT, INSERT, UPDATE and DELETE on its tables.
3. Set the environment variables from [.env.example](.env.example) in hPanel. Use your exact public HTTPS origin for VITE_SITE_URL at build time and runtime, without a path. Redirect alternative domains to that origin. Set VITE_STATIC_ONLY=false. Use MYSQL_SSL=true for a remote TLS connection. Keep credentials in server variables only.
4. Set UPLOAD_DIR to an absolute, writable, persistent folder outside the deployed source and dist. Verify that it survives a redeploy before adding client media. Back up this folder and MySQL together. Restrict access to backups. Set TRUST_PROXY_HOPS only if the trusted proxy count is known, otherwise rate limits use the socket address.
5. Set ADMIN_EMAIL to the one permitted administrator. Configure SMTP_HOST, SMTP_PORT, SMTP_USER and SMTP_PASS with a working mailbox. Port 465 uses implicit TLS, other ports use STARTTLS. SMTP_FROM defaults to SMTP_USER. LEAD_EMAIL defaults to the business email in src/business.json.
6. Run `npm run release:check` after building, in the runtime environment with access to the persistent folder, MySQL and SMTP. It checks the full-site build, domain, sitemap and metadata, creates and removes a temporary directory under UPLOAD_DIR, checks read access to six tables and verifies SMTP login without sending email. Resolve any failure before release.
7. Visit /admin, choose Forgot password and use ADMIN_EMAIL to receive a one-time setup link. Links expire after 20 minutes. Set a password of at least 10 characters and at most 72 UTF-8 bytes. Changing it invalidates existing sessions. Sessions last eight hours.
8. Verify a sample quote in the dashboard and mailbox, upload a photo and check the public page, sign out and verify inbox access is closed. Direct forms save before sending email. Unconfirmed alerts remain visible in the inbox without automatic retry. WhatsApp links open an independent conversation.

### MySQL connection options

For remote MySQL, set MYSQL_SSL=true and use the database hostname on the certificate. If your provider supplies a private CA, point MYSQL_SSL_CA_FILE to its trusted PEM file outside the deployment directory. For a local MySQL server using caching_sha2_password without TLS, MYSQL_SERVER_KEY_FILE can point to the server's trusted public PEM key. This only protects the password exchange. Use TLS for remote traffic. Keep both files outside public and dist. Never upload a private key.

## Client workflow

In Admin > Services > Add service, enter a name and an optional description, then publish and add a photo. Edit details keeps the same page address. Built-in services support photo updates only. Upload JPG, PNG or WebP photos and MP4 or WebM videos below 50 MB each. The browser converts images to WebP at up to 1920 pixels. Keep original files separately. Removing a custom banner restores the original. Original gallery clips can be hidden or shown. Check hosting upload limits with a typical phone video.

## Development

Use Node 22.12+ or 24. Run `npm ci` and `npm run check` for lint, tests and a production build. For the complete app, set server variables and run `npm start`. For local testing only set APP_ORIGIN=http://127.0.0.1:4279 and leave the public VITE_SITE_URL empty or use an HTTPS domain. Node reads the process environment. To use an ignored local file run `node --env-file=.env.local server.js` after building.

On this Windows development machine, the ignored .env.development.local points MANASVI_LOCAL_DIR to a dedicated local profile outside the repository. Run npm run dev and visit http://localhost:5173/admin. The development server connects directly to Express and starts the private MySQL instance when needed. The profile contains local credentials and uploads. Keep it out of source control and deployment packages. Local mail and email resets are disabled.

The integration test uses a disposable MySQL database ending in _test with the schema already imported. Set MYSQL_DATABASE, MYSQL_USER, MYSQL_PASSWORD, MYSQL_HOST and RUN_MYSQL_TESTS=1 and run `npm test`. It writes sample records and uses a stub mailbox. Never point it at production.

Without MySQL, non-production Node, Vite dev and preview can save test submissions locally in LEAD_DIR, defaulting to .manasvi-borewell in the home directory. These records are separate from MySQL. Use `npm run enquiries` privately for this local file only. To use the Express API during Vite development, run the built server separately, set its APP_ORIGIN to the Vite browser origin and start Vite with DEV_API_URL pointing to the Express server.

The legacy static build uses VITE_STATIC_ONLY=true and supports WhatsApp without the admin or direct submissions. The existing Vercel configuration selects this mode. On Hostinger deploy the Express app instead.
