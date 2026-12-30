import { isAbsolute, relative, sep } from "node:path";
import { validEmail } from "../src/enquiries.js";
import { settings } from "../src/config.js";

export function validateRelease(env, build) {
  const missing = [
    "VITE_SITE_URL",
    "MYSQL_DATABASE",
    "MYSQL_USER",
    "MYSQL_PASSWORD",
    "ADMIN_EMAIL",
    "UPLOAD_DIR",
    "SMTP_HOST",
    "SMTP_USER",
    "SMTP_PASS",
  ].filter((name) => !env[name]?.trim());
  if (missing.length) throw Error("Missing settings: " + missing.join(", "));
  const { site, storage } = settings(env);
  if (!storage || !build.storage)
    throw Error(
      "Rebuild with VITE_STATIC_ONLY=false for the full Express app.",
    );
  if (
    build.site !== site ||
    (env.APP_ORIGIN && new URL(env.APP_ORIGIN).origin !== site)
  )
    throw Error(
      "Use the same VITE_SITE_URL at build and runtime. Remove local APP_ORIGIN.",
    );
  for (const key of ["ADMIN_EMAIL", "LEAD_EMAIL"]) {
    if (env[key] && !validEmail(env[key])) throw Error("Check " + key);
  }
  const path = relative(process.cwd(), env.UPLOAD_DIR);
  if (
    !isAbsolute(env.UPLOAD_DIR) ||
    !(isAbsolute(path) || path.startsWith(".." + sep))
  )
    throw Error("Use an absolute UPLOAD_DIR outside the deployment directory.");
  if (
    !env.MYSQL_SOCKET &&
    !["localhost", "127.0.0.1", "::1"].includes(
      env.MYSQL_HOST || "localhost",
    ) &&
    env.MYSQL_SSL !== "true"
  )
    throw Error("Use MYSQL_SSL=true for remote MySQL connections.");
}
