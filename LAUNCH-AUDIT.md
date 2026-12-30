# Manasvi Infra Engineering launch audit

30 December 2026 · **Local checks passed. Production verification pending.**

## Results after fixes

- Lint and production build passed. All 16 tests passed with the disposable MySQL 8.4 database enabled. The standard local run skips the database integration test. Test discovery now ignores generated browser scripts.
- The application connected after the MySQL authentication cache was cleared using a trusted public key. A separate TLS configuration supports a provider CA. The hosting provider's connection has yet to be tested.
- Chrome loaded all 40 public pages and the admin sign-in page at 320, 390 and 1440 pixels. No page errors or horizontal overflow appeared. Automated axe scans at 390 pixels returned no violations on those 41 pages. Manual assistive technology testing remains worthwhile.
- Fixed the footer link name, contact landmark, service headings and duplicate gallery descriptions. The favicon fallback now resolves. Pause and resume worked at 320 pixels.
- The new privacy notice opens separately so a visitor can return to the quote form. All four direct enquiry flows returned 201 with visible receipts. WhatsApp handoff text explains when the draft is shared.
- Login, password recovery with a stub mailbox, inbox actions, uploads, replacement, removal, custom services and logout passed integration tests. All six original videos played during the audit.
- With a temporary HTTPS origin the release check verified all 40 sitemap entries, canonical URLs and social tags, checked upload write access and queried all six MySQL tables. The check correctly failed against an unavailable test SMTP endpoint. No real mail was sent.
- The temporary domain was removed. Local builds without a domain intentionally omit the sitemap and absolute social URLs. Rebuild on the host with the final settings.

## Before opening to the public

1. Follow [the Hostinger guide](README.md). Deploy the full Express app with VITE_STATIC_ONLY=false. The separate Vercel configuration remains WhatsApp-only. Exclude local output, test data and credentials.
2. Set the final VITE_SITE_URL at build and runtime. Check DNS, HTTPS, alternate domain redirects, /robots.txt and /sitemap.xml.
3. Import the schema and run `npm run release:check` in the hosting environment. Confirm a fresh database connection and SMTP authentication. The check does not send mail.
4. Complete admin recovery from a real mailbox. Verify a quote in both the dashboard and email. Test calls and WhatsApp with the business owner. Verify sign-out.
5. Confirm a photo, phone video and test enquiry survive a staging redeploy. Verify a restore from backup.
6. Confirm the office pin, 16+ years experience claim, rights to named project footage and the privacy notice against actual business practices. Check iOS Safari and Android Chrome on mobile data.

No production deployment was made. This audit does not certify legal compliance, security, hosting uptime or external delivery.
