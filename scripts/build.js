import { readFile, writeFile, mkdir } from "node:fs/promises";
import { render, routes, site } from "../.render/render.js";
const template = await readFile("dist/index.html", "utf8");
await mkdir("dist/admin", { recursive: true });
await writeFile(
  "dist/admin/index.html",
  template.replace(
    "</head>",
    '<title>Manasvi admin</title><meta name="robots" content="noindex,nofollow"></head>',
  ),
);
for (const route of [...routes, "/404"]) {
  let head = "";
  const html = render(route).replace(
    /<title>.*?<\/title>|<meta [^>]+>|<link [^>]+>/g,
    (tag) => {
      head += tag;
      return "";
    },
  );
  const folder = "dist" + route;
  if (route !== "/404") await mkdir(folder, { recursive: true });
  const output = template
    .replace("</head>", () => head + "</head>")
    .replace(
      '<div id="root"></div>',
      () =>
        '<div id="root" data-path="' +
        (route === "/" ? "" : route) +
        '">' +
        html +
        "</div>",
    );
  await writeFile(
    route === "/404" ? "dist/404.html" : folder + "/index.html",
    output,
  );
}
let robots = "User-agent: *\nAllow: /\nDisallow: /api/\n";
if (site) {
  robots += "Sitemap: " + site + "/sitemap.xml\n";
  await writeFile(
    "dist/sitemap.xml",
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      routes
        .map((route) => "<url><loc>" + site + route + "</loc></url>")
        .join("\n") +
      "</urlset>",
  );
} else
  console.warn(
    "Set VITE_SITE_URL for the sitemap, absolute canonical URLs and social previews.",
  );
await writeFile("dist/robots.txt", robots);
await writeFile(
  "dist/_redirects",
  routes
    .map(
      (route) => (route === "/" ? "/index" : route) + ".html " + route + " 301",
    )
    .join("\n") + "\n",
);
console.log("Generated " + routes.length + " pages and 404.html");
