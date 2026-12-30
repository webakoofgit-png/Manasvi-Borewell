import { mkdir, mkdtemp, readFile, rmdir } from "node:fs/promises";
import { join } from "node:path";
import { connect } from "../backend.js";
import { createNotifier } from "../notifications.js";
import { validateRelease } from "./release.js";

const env = process.env;
let step = "build (run npm run build first)";
try {
  const build = await import("../.render/render.js");
  step = "release settings";
  validateRelease(env, build);
  const mail = createNotifier(env);
  step = "generated sitemap and metadata";
  const sitemap = await readFile("dist/sitemap.xml", "utf8");
  for (const route of build.routes) {
    const html = await readFile(join("dist", route, "index.html"), "utf8");
    const url = build.site + route;
    if (
      !sitemap.includes("<loc>" + url + "</loc>") ||
      !html.includes('rel="canonical" href="' + url + '"') ||
      !html.includes('property="og:url" content="' + url + '"') ||
      !html.includes(
        'property="og:image" content="' + build.site + '/assets/hdd.jpg"',
      )
    )
      throw Error("Check generated page " + route);
  }
  console.log("Verified metadata for " + build.routes.length + " pages.");
  step = "upload directory write access";
  await mkdir(env.UPLOAD_DIR, { recursive: true });
  const probe = await mkdtemp(join(env.UPLOAD_DIR, ".write-check-"));
  await rmdir(probe);
  step = "MySQL connection and schema";
  const pool = connect(env);
  try {
    for (const table of [
      "admins",
      "sessions",
      "services",
      "enquiries",
      "media",
      "limits",
    ])
      await pool.query("SELECT 1 FROM site_" + table + " LIMIT 0");
  } finally {
    await pool.end();
  }
  step = "SMTP authentication";
  await mail.verify();
  console.log(
    "Upload directory, MySQL tables and SMTP login passed. No email sent.",
  );
} catch (error) {
  const detail =
    step === "release settings" || step === "generated sitemap and metadata"
      ? error.message
      : error.code || "check configuration";
  console.error("Failed " + step + ": " + detail);
  process.exitCode = 1;
}
