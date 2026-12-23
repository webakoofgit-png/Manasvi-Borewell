import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { createApi } from "./api.js";
import pages from "./src/catalog.js";
function install(server) {
  const api = createApi();
  server.middlewares.use("/api/enquiries", (req, res, next) =>
    req.method === "POST" ? api(req, res) : next(),
  );
}
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), [
    "VITE_SITE_URL",
    "SITE_URL",
    "VERCEL_PROJECT_PRODUCTION_URL",
    "RENDER_EXTERNAL_URL",
  ]);
  const origin =
    env.VITE_SITE_URL ||
    env.SITE_URL ||
    env.RENDER_EXTERNAL_URL ||
    (env.VERCEL_PROJECT_PRODUCTION_URL
      ? "https://" + env.VERCEL_PROJECT_PRODUCTION_URL
      : "");
  if (process.env.REQUIRE_SITE_URL === "true" && !origin)
    throw Error("Set VITE_SITE_URL to the public HTTPS origin before release.");
  return {
    build: {
      rollupOptions: {
        output: {
          assetFileNames: (asset) =>
            asset.names.some((name) => name.endsWith(".mp4"))
              ? "assets/video-[hash][extname]"
              : "assets/[name]-[hash][extname]",
        },
      },
    },
    define: { "import.meta.env.VITE_SITE_URL": JSON.stringify(origin) },
    plugins: [
      react(),
      {
        name: "enquiries",
        configureServer: install,
        configurePreviewServer(server) {
          install(server);
          server.middlewares.use((req, res, next) => {
            const url = new URL(req.url, "http://localhost");
            const id = url.pathname.replace(/^\//, "").replace(/\/$/, "");
            if (id !== "index" && Object.hasOwn(pages, id)) {
              req.url = "/" + id + "/index.html" + url.search;
            }
            next();
          });
        },
      },
    ],
  };
});
