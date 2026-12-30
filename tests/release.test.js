import test from "node:test";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { validateRelease } from "../scripts/release.js";
import { connect } from "../backend.js";

const build = { site: "https://example.org", storage: true };
const env = {
  VITE_SITE_URL: build.site,
  ADMIN_EMAIL: "admin@example.org",
  MYSQL_USER: "example",
  MYSQL_PASSWORD: "example",
  MYSQL_DATABASE: "example",
  SMTP_HOST: "mail.example.org",
  SMTP_USER: "mail",
  SMTP_PASS: "example",
  UPLOAD_DIR: resolve("../media"),
};
test("release requires matching full-site build, mail and persistent storage settings", () => {
  validateRelease(env, build);
  assert.throws(
    () => validateRelease(env, { ...build, storage: false }),
    /STATIC_ONLY/,
  );
  assert.throws(() => validateRelease(env, { ...build, site: "" }), /SITE_URL/);
  for (const invalid of [
    { VITE_SITE_URL: "" },
    { APP_ORIGIN: "http://localhost:4279" },
    { SMTP_PASS: "" },
    { UPLOAD_DIR: resolve("dist/media") },
    { ADMIN_EMAIL: "invalid" },
    { MYSQL_HOST: "db.example.org" },
    { VITE_STATIC_ONLY: "true" },
  ])
    assert.throws(() => validateRelease({ ...env, ...invalid }, build));
  validateRelease(
    { ...env, MYSQL_HOST: "db.example.org", MYSQL_SSL: "true" },
    build,
  );
});

test("a configured MySQL CA cannot be silently ignored", () => {
  assert.throws(
    () => connect({ MYSQL_SSL_CA_FILE: "ca.pem" }),
    /MYSQL_SSL=true/,
  );
});
