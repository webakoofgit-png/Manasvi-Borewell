import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile, mkdtemp, unlink, rmdir } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createServer } from "node:http";
import { once } from "node:events";
import { estimate, message, validate } from "../src/enquiries.js";
import { settings } from "../src/config.js";
import pages from "../src/catalog.js";
import { createApi } from "../api.js";
import { createNotifier } from "../notifications.js";
import { createTransport } from "nodemailer";

const quote = {
  kind: "quote",
  person: " Test ",
  place: "Site",
  callback: "1234567890",
  service: "Help me choose",
};
const contact = {
  kind: "contact",
  person: "Test User",
  email: "test@example.org",
  callback: "9876543210",
  place: "Panvel",
  message: "Please call me.",
};
test("contact form validates and includes all five fields in WhatsApp", () => {
  assert.deepEqual(validate(contact, []), contact);
  for (const key of ["person", "email", "callback", "place", "message"]) {
    assert.ok(message(contact).includes(contact[key]));
    assert.equal(validate({ ...contact, [key]: " " }, []), null);
  }
  assert.equal(validate({ ...contact, email: "bad@" }, []), null);
  assert.equal(validate({ ...contact, callback: "abc" }, []), null);
});
test("routes and galleries reference existing pages and assets", async () => {
  for (const data of Object.values(pages)) {
    assert.ok(data.title && data.description);
    for (const group of ["links", "topics", "articles", "cards"]) {
      for (const [slug] of data[group] || []) assert.ok(pages[slug], slug);
    }
  }
  for (const [id, , service] of pages.index.cards)
    assert.equal(pages[id].service, service);
  for (const scene of pages.projects.scenes) {
    assert.ok(pages[scene.service].service);
    await access(join("public/assets", scene.photo));
  }
});
test("public configuration validates numbers and origin", () => {
  assert.throws(() => settings({ VITE_PHONE: "undefined" }));
  assert.throws(() => settings({ VITE_SITE_URL: "https://example.org/sub" }));
  assert.equal(
    settings({ VITE_SITE_URL: "https://example.org/" }).site,
    "https://example.org",
  );
  assert.equal(settings({ VITE_STATIC_ONLY: "true" }).storage, false);
});
test("calculator includes all charges and rejects inconsistent inputs", () => {
  const inputs = { depth: 300, rate: 80, casing: 40, price: 200, other: 500 };
  assert.match(estimate(inputs), /₹32,500.00/);
  assert.match(
    estimate({
      ...inputs,
      survey: 1500,
      travel: 1000,
      outer: 500,
      fittings: 200,
      flushing: 300,
      taxes: 500,
    }),
    /₹36,500.00/,
  );
  assert.match(estimate({ ...inputs, survey: -1 }), /Check/);
  assert.match(estimate({ ...inputs, price: 0 }), /both/);
  assert.match(estimate({ ...inputs, casing: 301 }), /length/);
  assert.match(estimate({ ...inputs, rate: Infinity }), /Check/);
});
test("validation trims fields and rejects empty, invalid and oversized values", () => {
  assert.equal(validate(quote, []).person, "Test");
  for (const change of [
    { person: "   " },
    { kind: "unknown" },
    { place: "a".repeat(101) },
    { callback: "12" },
    { callback: "0000000000" },
    { callback: "+91 00000 00000" },
    { callback: "111-111-1111" },
    { service: "Invalid" },
  ])
    assert.equal(validate({ ...quote, ...change }, []), null);
  assert.ok(message(validate(quote, [])).includes("Site: Site"));
});
test("API saves all four enquiry types and never returns private records", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "manasvi-test-"));
  const file = join(dir, "enquiries.jsonl");
  const alerts = [];
  const server = createServer(createApi(dir, (record) => alerts.push(record)));
  t.after(async () => {
    server.close();
    await unlink(file).catch((err) => {
      if (err.code !== "ENOENT") throw err;
    });
    await rmdir(dir);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const url = "http://127.0.0.1:" + server.address().port;
  const post = (data) =>
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  assert.equal((await fetch(url)).status, 405);
  assert.equal((await post({ ...quote, person: " " })).status, 400);
  assert.equal((await post({ ...quote, notes: "x".repeat(8200) })).status, 413);
  for (const data of [
    quote,
    contact,
    { kind: "coverage", town: "Test", region: "Area" },
    { kind: "feedback", customer: "Test", place: "Site", review: "Good" },
  ]) {
    const res = await post({
      callback: quote.callback,
      ...data,
      extra: "ignore",
    });
    assert.equal(res.status, 201);
    assert.deepEqual(await res.json(), { saved: true });
  }
  const rows = (await readFile(file, "utf8"))
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line));
  assert.deepEqual(
    rows.map((row) => row.kind),
    ["quote", "contact", "coverage", "feedback"],
  );
  assert.deepEqual(rows[1], { createdAt: rows[1].createdAt, ...contact });
  assert.equal(rows[0].extra, undefined);
  assert.deepEqual(alerts, rows);
});

test("email alerts use configured recipients without contacting a mail server", async () => {
  assert.equal(createNotifier({}), null);
  assert.throws(() => createNotifier({ SMTP_HOST: "mail.example.org" }));
  const notify = createNotifier(
    {
      SMTP_HOST: "mail.example.org",
      SMTP_USER: "mailer@example.org",
      SMTP_PASS: "test",
      LEAD_EMAIL: "sales@example.org",
    },
    () => createTransport({ jsonTransport: true }),
  );
  const { message: raw } = await notify(contact);
  const mail = JSON.parse(raw);
  assert.equal(mail.to[0].address, "sales@example.org");
  assert.ok(mail.text.includes(contact.callback));
  assert.ok(mail.text.includes(contact.message));
});

test("all pages have distinct descriptions and titles", () => {
  const all = Object.values(pages);
  for (const key of ["title", "description"])
    assert.equal(new Set(all.map((page) => page[key])).size, all.length);
});

test("all twelve engineering services are distinct and available for quotes", () => {
  const services = pages.index.cards.map((card) => card[2]);
  assert.equal(new Set(services).size, 12);
  for (const service of services)
    assert.equal(validate({ ...quote, service }, services).service, service);
  assert.ok(pages.index.title.startsWith("MANASVI INFRA ENGINEERING"));
});
