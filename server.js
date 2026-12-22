import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { resolve, extname, join } from "node:path";
import { createApi } from "./api.js";
import pages from "./src/catalog.js";
const dir = resolve("dist");
const files = new Map([
  ["/", "index.html"],
  ["/robots.txt", "robots.txt"],
]);
for (const file of await readdir(dir))
  if (file === "sitemap.xml") files.set("/" + file, file);
for (const asset of await readdir(join(dir, "assets")))
  files.set("/assets/" + asset, "assets/" + asset);
const types = {
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".js": "text/javascript",
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".txt": "text/plain",
  ".xml": "application/xml",
};
const redirects = new Map();
for (const id of Object.keys(pages)) {
  const path = id === "index" ? "/" : "/" + id;
  if (id !== "index") {
    files.set(path, id + "/index.html");
    redirects.set(path + "/", path);
  }
  redirects.set("/" + id + ".html", path);
}
const api = createApi();
createServer(async (req, res) => {
  const [path, query] = req.url.split(/\?(.*)/s);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  if (path === "/api/enquiries") return api(req, res);
  if (!["GET", "HEAD"].includes(req.method)) {
    res.writeHead(405);
    return res.end();
  }
  if (redirects.has(path)) {
    res.writeHead(301, {
      Location: redirects.get(path) + (query ? "?" + query : ""),
    });
    return res.end();
  }
  const file = files.get(path);
  try {
    const bytes = await readFile(join(dir, file || "404.html"));
    res.writeHead(file ? 200 : 404, {
      "Content-Type": types[extname(file || "404.html")],
      "Cache-Control": file?.startsWith("assets/")
        ? "public,max-age=86400"
        : "no-cache",
    });
    res.end(bytes);
  } catch {
    res.writeHead(500);
    res.end();
  }
}).listen(
  Number(process.env.PORT || 4279),
  process.env.HOST || "127.0.0.1",
  () =>
    console.log(
      "Manasvi server listening on port " + (process.env.PORT || 4279),
    ),
);
