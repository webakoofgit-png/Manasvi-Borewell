import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { createApi } from "./api.js";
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
      configurePreviewServer: install,
    },
  ],
});
