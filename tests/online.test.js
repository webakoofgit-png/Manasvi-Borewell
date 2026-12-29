import { test } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { connect, mountBackend } from "../backend.js";
const origin = "http://127.0.0.1";
async function fixture(t, pool, mail) {
  const app = express();
  const dir = await mkdtemp(join(tmpdir(), "manasvi-media-"));
  await mountBackend(
    app,
    { ADMIN_EMAIL: "demo@example.com", SITE_URL: origin, UPLOAD_DIR: dir },
    pool,
    mail,
  );
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(async () => {
    server.close();
    await rm(dir, { recursive: true, force: true });
  });
  const base = origin + ":" + server.address().port;
  let cookie = "";
  return async (action, data, expected = 200) => {
    const headers = { cookie, origin };
    const options = { headers };
    if (data) {
      options.method = "POST";
      options.body = data instanceof FormData ? data : JSON.stringify(data);
      if (!(data instanceof FormData))
        headers["Content-Type"] = "application/json";
    }
    const response = await fetch(
      base + (action.startsWith("/") ? action : "/api/" + action),
      options,
    );
    assert.equal(response.status, expected, action);
    if (response.headers.has("set-cookie"))
      cookie = response.headers.get("set-cookie").split(";")[0];
    if (
      response.ok &&
      response.headers.get("content-type").includes("application/json")
    )
      return response.json();
    return response;
  };
}
const quote = {
  kind: "quote",
  callback: "2025550123",
  service: "Help me choose",
  person: "Sample",
  place: "Panvel",
};
test("Express protects private records and checks enquiry inputs", async (t) => {
  const api = await fixture(t, { execute: async () => [[]] });
  await api("inbox", null, 401);
  await api("services", { name: "Test" }, 401);
  await api("remove", { id: 1, path: null }, 401);
  await api("enquiries", {}, 400);
  assert.equal(await api("session"), false);
});
test("Express saves enquiries before mailing", async (t) => {
  const events = [];
  const api = await fixture(
    t,
    {
      execute: async (q) => {
        if (q.startsWith("INSERT INTO site_enquiries")) {
          events.push("saved");
          return [{ insertId: 3 }];
        }
        if (q.startsWith("UPDATE site_enquiries")) events.push("emailed");
        return [[]];
      },
    },
    async () => events.push("mail"),
  );
  assert.deepEqual(await api("enquiries", quote, 201), { saved: true });
  assert.deepEqual(events, ["saved", "mail", "emailed"]);
});
test(
  "MySQL login, recovery, quote inbox, media and sign-out",
  { skip: process.env.RUN_MYSQL_TESTS !== "1" },
  async (t) => {
    assert.match(process.env.MYSQL_DATABASE, /_test$/);
    const pool = connect(process.env);
    t.after(() => pool.end());
    let secret;
    const mail = async () => {};
    mail.reset = async (_, link) => {
      secret = link.split("#reset=")[1];
    };
    const api = await fixture(t, pool, mail);
    const email = "demo@example.com",
      password = "local-integration-sample";
    await api("forgot", { email });
    await api("reset", { token: secret, password });
    await api("reset", { token: secret, password }, 400);
    await api("login", { email, password });
    assert.equal(await api("session"), true);
    await api("enquiries", quote, 201);
    const [lead] = await api("inbox");
    assert.deepEqual(lead.details, { ...quote, notes: "" });
    await api("contacted", { id: lead.id, contacted: true });
    assert.equal((await api("inbox"))[0].contacted, true);
    await api("delete-enquiry", { id: lead.id });
    async function upload(file, slot, old, expected = 200) {
      const form = new FormData();
      form.set("file", new Blob([await readFile(file)]), "upload");
      form.set("slot", slot);
      if (old) {
        form.set("id", old.id);
        form.set("path", old.path);
      }
      return api("upload", form, expected);
    }
    await api("services", { name: " " }, 400);
    const name = "Sample " + Date.now();
    const created = await api("services", { name }, 201);
    try {
      await api("services", { name }, 409);
      const updated = await api("services", {
        ...created,
        name: name + " updated",
        description: "Details",
      });
      assert.equal(updated.slug, created.slug);
      assert.deepEqual(
        (await api("services")).find((x) => x.slug === created.slug),
        updated,
      );
      await api("enquiries", { ...quote, service: updated.name }, 201);
      const [entry] = await api("inbox");
      assert.equal(entry.details.service, updated.name);
      await api("delete-enquiry", { id: entry.id });
      const photo = await upload(
        "public/assets/home.webp",
        "service-" + updated.slug,
      );
      await api("remove", photo);
    } finally {
      await pool.execute("DELETE FROM site_services WHERE slug=?", [
        created.slug,
      ]);
    }
    await upload("package.json", "gallery", null, 415);
    const first = await upload("public/assets/farm.webp", "banner-0");
    const second = await upload("public/assets/home.webp", "banner-0", first);
    await api("/uploads/" + first.path, null, 404);
    await api("/uploads/" + second.path);
    await api("remove", second);
    const clip = await upload("src/videos/JNPA HDD work.mp4", "gallery");
    await upload("public/assets/home.webp", "gallery", clip, 415);
    assert.ok((await api("media")).some((x) => x.path === clip.path));
    await api("remove", clip);
    const hidden = await api("hide", { slot: "clip-tata" });
    await api("remove", hidden);
    await api("logout", {});
    await api("inbox", null, 401);
  },
);
