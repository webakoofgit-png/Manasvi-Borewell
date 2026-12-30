import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { createApi } from "./api.js";
import pages from "./src/catalog.js";
function install(server) {
  if (process.env.DEV_API_URL) return;
  for (const route of ["/api/media", "/api/services"])
    server.middlewares.use(route, (req, res) => {
      res.setHeader("Content-Type", "application/json");
      res.end("[]");
    });
  const api = createApi();
  server.middlewares.use("/api/enquiries", (req, res, next) =>
    req.method === "POST" ? api(req, res) : next(),
  );
}
export default defineConfig(({ mode, command, isPreview }) => {
  const localDir =
    command === "serve" &&
    !isPreview &&
    mode === "development" &&
    !process.env.DEV_API_URL
      ? loadEnv(mode, process.cwd(), "MANASVI_LOCAL_DIR").MANASVI_LOCAL_DIR
      : undefined;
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
    server: {
      ...(localDir ? { host: "localhost", port: 5173, strictPort: true } : {}),
      proxy: process.env.DEV_API_URL
        ? {
            "/api": process.env.DEV_API_URL,
            "/uploads": process.env.DEV_API_URL,
          }
        : undefined,
    },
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
    define: {
      "import.meta.env.DEV_ADMIN_AVAILABLE": JSON.stringify(
        Boolean(localDir || process.env.DEV_API_URL),
      ),
      "import.meta.env.LOCAL_ADMIN": JSON.stringify(Boolean(localDir)),
      "import.meta.env.VITE_SITE_URL": JSON.stringify(origin),
    },
    plugins: [
      react(),
      {
        name: "enquiries",
        async configureServer(server) {
          if (!localDir) return install(server);
          const { installLocalBackend } =
            await import("./scripts/dev-backend.js");
          await installLocalBackend(server, localDir);
        },
        configurePreviewServer(server) {
          install(server);
          server.middlewares.use((req, res, next) => {
            const url = new URL(req.url, "http://localhost");
            const id = url.pathname.replace(/^\//, "").replace(/\/$/, "");
            if (
              id === "admin" ||
              (id !== "index" && Object.hasOwn(pages, id))
            ) {
              req.url = "/" + id + "/index.html" + url.search;
            }
            next();
          });
        },
      },
    ],
  };
});
