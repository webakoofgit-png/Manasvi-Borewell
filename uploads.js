import multer from "multer";
import { fileTypeFromFile } from "file-type";
import { rename, unlink } from "node:fs/promises";
import { join } from "node:path";
import pages from "./src/content.json" with { type: "json" };
const slots = new Set([
  "banner-0",
  "banner-1",
  "banner-2",
  "gallery",
  ...pages.projects.scenes.map((s) => "project-" + s.service),
  ...pages.index.cards.map((c) => "service-" + c[0]),
]);
const clips = new Set([
  "clip-tata",
  "clip-jnpa",
  "clip-earthing",
  "clip-drilling",
  "clip-pump",
  "clip-water",
]);
const allowed = /^[0-9a-f]{32}\.(webp|mp4|webm)$/;
export function mountMedia(app, api, sql, dir) {
  const upload = multer({
    dest: join(dir, ".staging"),
    limits: { files: 1, fileSize: 50000000, fields: 3, fieldSize: 256 },
  });
  async function discard(name) {
    if (allowed.test(name))
      await unlink(join(dir, name)).catch(() =>
        console.warn("Check upload cleanup", name),
      );
  }
  app.get("/uploads/:name", (req, res) => {
    if (!allowed.test(req.params.name)) return res.sendStatus(404);
    res.sendFile(
      req.params.name,
      { root: dir, maxAge: "1y", immutable: true },
      (error) => {
        if (error && !res.headersSent) res.sendStatus(error.status || 404);
      },
    );
  });
  api.post("/upload", upload.single("file"), async (req, res) => {
    if (!req.file) return res.sendStatus(400);
    let pending = req.file.path;
    try {
      const { slot, path: previous } = req.body;
      const custom =
        typeof slot === "string" &&
        /^service-service-[a-z0-9-]{1,90}$/.test(slot) &&
        (
          await sql("SELECT 1 FROM site_services WHERE slug=?", [
            slot.slice("service-".length),
          ])
        ).length > 0;
      const id = Number(req.body.id || 0);
      const type = await fileTypeFromFile(pending);
      if (
        (!slots.has(slot) && !custom) ||
        !Number.isInteger(id) ||
        id < 0 ||
        (id && !allowed.test(previous))
      )
        return res.sendStatus(400);
      if (
        !["webp", "mp4", "webm"].includes(type?.ext) ||
        (id && previous.endsWith(".webp") !== (type.ext === "webp")) ||
        (type.ext !== "webp" &&
          slot !== "gallery" &&
          !slot.startsWith("project-"))
      )
        return res.sendStatus(415);
      const path = req.file.filename + "." + type.ext;
      if (!allowed.test(path)) throw Error("Invalid generated filename");
      const destination = join(dir, path);
      await rename(pending, destination);
      pending = destination;
      const saved = id
        ? await sql(
            "UPDATE site_media SET path=? WHERE slot=? AND id=? AND path=?",
            [path, slot, id, previous],
          )
        : await sql("INSERT INTO site_media(slot,path) VALUES(?,?)", [
            slot,
            path,
          ]);
      if (!saved.affectedRows) return res.sendStatus(409);
      pending = null;
      if (id) await discard(previous);
      res.json({ slot, path, id: id || saved.insertId });
    } finally {
      if (pending)
        await unlink(pending).catch(() =>
          console.warn("Check temporary upload cleanup"),
        );
    }
  });
  api.post("/hide", async (req, res) => {
    const slot = req.body?.slot;
    if (!clips.has(slot)) return res.sendStatus(400);
    const { insertId } = await sql("INSERT INTO site_media(slot) VALUES(?)", [
      slot,
    ]);
    res.json({ id: insertId, slot, path: null });
  });
  api.post("/remove", async (req, res) => {
    const { id, path } = req.body || {};
    if (!Number.isInteger(id) || (path !== null && !allowed.test(path)))
      return res.sendStatus(400);
    const result = await sql(
      "DELETE FROM site_media WHERE id=? AND path <=> ?",
      [id, path],
    );
    if (!result.affectedRows) return res.sendStatus(409);
    if (path) await discard(path);
    res.json(true);
  });
}
