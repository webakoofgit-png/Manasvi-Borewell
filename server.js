import { createServer } from "node:http";
import { createReadStream, statSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import { resolve, extname, join } from "node:path";
import { createApi } from "./api.js";
import { createNotifier } from "./notifications.js";
import { gzipSync } from "node:zlib";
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
const notify = createNotifier(process.env);
if (!notify)
  console.warn(
    "Email alerts are off. Monitor saved leads with npm run enquiries.",
  );
const api = createApi(undefined, notify);
const videoSizes = new Map();
const compressed = new Map();
for (const file of new Set([...files.values(), "404.html"])) {
  if (file.endsWith(".mp4"))
    videoSizes.set(file, statSync(join(dir, file)).size);
  if (/\.(html|css|js|svg|xml)$/.test(file))
    compressed.set(file, gzipSync(await readFile(join(dir, file))));
}
function streamVideo(req, res, file) {
  const size = videoSizes.get(file);
  let start = 0,
    end = size - 1;
  const range = req.headers.range?.match(/^bytes=(\d*)-(\d*)$/i);
  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("Content-Type", "video/mp4");
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  if (range) {
    if (!range[1]) start = Math.max(0, size - Number(range[2]));
    else {
      start = Number(range[1]);
      if (range[2]) end = Math.min(end, Number(range[2]));
    }
    if (start > end) {
      res.writeHead(416, { "Content-Range": "bytes */" + size });
      return res.end();
    }
    res.setHeader("Content-Range", "bytes " + start + "-" + end + "/" + size);
  }
  res.writeHead(range ? 206 : 200, { "Content-Length": end - start + 1 });
  if (req.method === "HEAD") return res.end();
  const stream = createReadStream(join(dir, file), { start, end });
  res.on("close", () => stream.destroy());
  stream.on("error", () => res.destroy());
  stream.pipe(res);
}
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
  if (videoSizes.has(file)) return streamVideo(req, res, file);
  try {
    const name = file || "404.html";
    const gzip =
      compressed.has(name) &&
      req.headers["accept-encoding"]
        ?.split(",")
        .some((value) =>
          /^gzip(?:\s*;\s*q=(?:1(?:\.0*)?|0\.\d*[1-9]\d*))?$/i.test(
            value.trim(),
          ),
        );
    if (compressed.has(name)) res.setHeader("Vary", "Accept-Encoding");
    if (gzip) res.setHeader("Content-Encoding", "gzip");
    const bytes = gzip ? compressed.get(name) : await readFile(join(dir, name));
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
