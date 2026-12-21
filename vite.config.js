import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { createApi } from "./api.js";
import pages from "./src/catalog.js";
function install(server) {
  const api = createApi();
  server.middlewares.use("/api/enquiries", (req, res, next) =>
    req.method === "POST" ? api(req, res) : next(),
  );
}
export default defineConfig({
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
});
