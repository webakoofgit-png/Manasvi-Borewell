import express from "express";
import { createConnection } from "node:net";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import cookieParser from "cookie-parser";
import { randomBytes, createHash } from "node:crypto";
import { join, isAbsolute } from "node:path";
import { mkdir } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { validate, validEmail } from "./src/enquiries.js";
import pages from "./src/content.json" with { type: "json" };
import { mountMedia } from "./uploads.js";

const services = pages.index.cards.map((c) => c[2]);
const reserved = new Set(
  [...services, "Help me choose"].map((name) => name.toLowerCase()),
);
export async function listServices(pool) {
  return (
    await pool.execute(
      "SELECT slug,name,description FROM site_services ORDER BY id DESC",
    )
  )[0];
}
const token = () => randomBytes(32).toString("hex");
const digest = (value) => createHash("sha256").update(value).digest("hex");
const reject = (res, status) => res.status(status).json({ saved: false });
export function connect(env) {
  const serverPublicKey =
    env.MYSQL_SERVER_KEY ||
    (env.MYSQL_SERVER_KEY_FILE
      ? readFileSync(env.MYSQL_SERVER_KEY_FILE)
      : undefined);
  if (env.MYSQL_SSL_CA_FILE && env.MYSQL_SSL !== "true")
    throw Error("Set MYSQL_SSL=true when using MYSQL_SSL_CA_FILE");
  return mysql.createPool({
    host: env.MYSQL_HOST || "localhost",
    port: Number(env.MYSQL_PORT || 3306),
    serverPublicKey,
    ...(env.MYSQL_SOCKET && serverPublicKey
      ? {
          stream: () => createConnection(env.MYSQL_SOCKET),
        }
      : { socketPath: env.MYSQL_SOCKET || undefined }),
    user: env.MYSQL_USER,
    password: env.MYSQL_PASSWORD,
    database: env.MYSQL_DATABASE,
    connectionLimit: 5,
    queueLimit: 50,
    charset: "utf8mb4",
    timezone: "Z",
    ssl:
      env.MYSQL_SSL === "true"
        ? {
            rejectUnauthorized: true,
            verifyIdentity: true,
            ...(env.MYSQL_SSL_CA_FILE
              ? { ca: readFileSync(env.MYSQL_SSL_CA_FILE) }
              : {}),
          }
        : undefined,
  });
}
export async function mountBackend(app, env, pool, notify) {
  const email = env.ADMIN_EMAIL?.trim().toLowerCase();
  const origin = new URL(env.APP_ORIGIN || env.VITE_SITE_URL || env.SITE_URL)
    .origin;
  const secure = origin.startsWith("https://");
  if (!secure && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))
    throw Error("Use an HTTPS site URL");
  if (!email || !validEmail(email) || !isAbsolute(env.UPLOAD_DIR || ""))
    throw Error("Set ADMIN_EMAIL and an absolute persistent UPLOAD_DIR");
  const directory = env.UPLOAD_DIR;
  await mkdir(join(directory, ".staging"), { recursive: true, mode: 0o700 });
  const sql = async (q, params = []) => (await pool.execute(q, params))[0];
  await sql("SELECT 1 FROM site_sessions LIMIT 1");
  const api = express.Router();
  app.use("/api", api);
  api.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (req.method === "POST" && req.headers.origin !== origin)
      return reject(res, 403);
    next();
  });
  api.use(express.json({ limit: "16kb" }), cookieParser());
  const limit = (scope, max) => async (req, res, next) => {
    const key = digest(scope + "|" + req.ip);
    await sql("DELETE FROM site_limits WHERE expires_at<=UTC_TIMESTAMP()");
    await sql(
      "INSERT INTO site_limits VALUES (?,UTC_TIMESTAMP()+INTERVAL 10 MINUTE,1) ON DUPLICATE KEY UPDATE hits=hits+1",
      [key],
    );
    const [row] = await sql("SELECT hits FROM site_limits WHERE scope_key=?", [
      key,
    ]);
    if (row?.hits > max) return reject(res, 429);
    next();
  };
  api.post("/enquiries", limit("form", 20), async (req, res) => {
    if (!req.is("application/json")) return reject(res, 415);
    const names = services.slice();
    const choice = req.body?.service;
    if (
      req.body?.kind === "quote" &&
      typeof choice === "string" &&
      choice.length <= 100 &&
      !services.includes(choice) &&
      choice !== "Help me choose"
    ) {
      const [match] = await sql("SELECT name FROM site_services WHERE name=?", [
        choice,
      ]);
      if (match) names.push(match.name);
    }
    const record = validate(req.body, names);
    if (!record) return reject(res, 400);
    const { insertId } = await sql(
      "INSERT INTO site_enquiries(created_at,details) VALUES(UTC_TIMESTAMP(),?)",
      [JSON.stringify(record)],
    );
    res.status(201).json({ saved: true });
    if (notify)
      try {
        await notify({ ...record, createdAt: new Date().toISOString() });
        await sql("UPDATE site_enquiries SET emailed=1 WHERE id=?", [insertId]);
      } catch {
        console.error("Check alert for enquiry", insertId);
      }
  });
  api.get("/services", async (req, res) => res.json(await listServices(pool)));
  api.get("/media", async (req, res) =>
    res.json(await sql("SELECT id,slot,path FROM site_media ORDER BY id DESC")),
  );
  const cookie = "manasvi_admin";
  const options = { httpOnly: true, sameSite: "strict", secure, path: "/api" };
  const matches = (req) =>
    typeof req.body?.email === "string" &&
    req.body.email.trim().toLowerCase() === email;
  api.post("/forgot", limit("forgot", 4), async (req, res) => {
    if (!notify?.reset) return reject(res, 503);
    if (matches(req)) {
      const secret = token();
      const hash = digest(secret);
      await sql(
        "INSERT INTO site_admins(email,reset_hash,reset_until) VALUES(?,?,UTC_TIMESTAMP()+INTERVAL 20 MINUTE) ON DUPLICATE KEY UPDATE reset_hash=?,reset_until=UTC_TIMESTAMP()+INTERVAL 20 MINUTE",
        [email, hash, hash],
      );
      await notify.reset(email, origin + "/admin#reset=" + secret);
    }
    res.json(true);
  });
  api.post("/reset", limit("reset", 10), async (req, res) => {
    const { password, token: secret } = req.body || {};
    if (
      typeof password !== "string" ||
      password.length < 10 ||
      bcrypt.truncates(password) ||
      typeof secret !== "string" ||
      !/^[a-f0-9]{64}$/.test(secret)
    )
      return reject(res, 400);
    const result = await sql(
      "UPDATE site_admins SET password_hash=?,reset_hash=NULL,reset_until=NULL,revision=revision+1 WHERE email=? AND reset_hash=? AND reset_until>UTC_TIMESTAMP()",
      [await bcrypt.hash(password, 12), email, digest(secret)],
    );
    if (!result.affectedRows) return reject(res, 400);
    res.clearCookie(cookie, options).json(true);
  });
  api.post("/login", limit("login", 12), async (req, res) => {
    const [user] = await sql(
      "SELECT password_hash,revision FROM site_admins WHERE email=?",
      [email],
    );
    const pass = req.body?.password;
    if (
      !matches(req) ||
      !user?.password_hash ||
      typeof pass !== "string" ||
      bcrypt.truncates(pass) ||
      !(await bcrypt.compare(pass, user.password_hash))
    )
      return reject(res, 401);
    const value = token();
    await sql("DELETE FROM site_sessions WHERE expires_at<=UTC_TIMESTAMP()");
    await sql(
      "INSERT INTO site_sessions VALUES(?,?,?,UTC_TIMESTAMP()+INTERVAL 8 HOUR)",
      [digest(value), email, user.revision],
    );
    res.cookie(cookie, value, { ...options, maxAge: 28800000 }).json(true);
  });
  api.post("/logout", async (req, res) => {
    await sql("DELETE FROM site_sessions WHERE token_hash=?", [
      digest(String(req.cookies[cookie] || "")),
    ]);
    res.clearCookie(cookie, options).json(true);
  });
  api.use(async (req, res, next) => {
    const value = req.cookies[cookie];
    const logged =
      typeof value === "string" &&
      (
        await sql(
          "SELECT 1 FROM site_sessions s JOIN site_admins a ON s.email=a.email AND s.revision=a.revision WHERE s.token_hash=? AND s.email=? AND s.expires_at>UTC_TIMESTAMP()",
          [digest(value), email],
        )
      ).length > 0;
    if (req.path === "/session") return res.json(logged);
    if (!logged) return reject(res, 401);
    next();
  });
  api.post("/services", async (req, res) => {
    const { name, description = "", slug } = req.body || {};
    if (
      typeof name !== "string" ||
      typeof description !== "string" ||
      !name.trim() ||
      name.length > 100 ||
      description.length > 500
    )
      return reject(res, 400);
    const clean = name.trim().replace(/\s+/g, " ");
    if (reserved.has(clean.toLowerCase())) return reject(res, 409);
    const details = description.trim();
    const base = clean
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 72)
      .replace(/^-|-$/g, "");
    const key =
      slug ??
      "service-" + (base || "item") + "-" + randomBytes(4).toString("hex");
    if (typeof key !== "string" || !/^service-[a-z0-9-]{1,90}$/.test(key))
      return reject(res, 400);
    try {
      if (slug) {
        const change = await sql(
          "UPDATE site_services SET name=?,description=? WHERE slug=?",
          [clean, details, key],
        );
        if (!change.affectedRows) return reject(res, 404);
      } else
        await sql(
          "INSERT INTO site_services(slug,name,description) VALUES (?,?,?)",
          [key, clean, details],
        );
      res
        .status(slug ? 200 : 201)
        .json({ slug: key, name: clean, description: details });
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY") return reject(res, 409);
      throw error;
    }
  });
  api.get("/inbox", async (req, res) => {
    const rows = await sql("SELECT * FROM site_enquiries ORDER BY id DESC");
    res.json(
      rows.map((r) => ({
        ...r,
        details:
          typeof r.details === "string" ? JSON.parse(r.details) : r.details,
        contacted: Boolean(r.contacted),
        emailed: Boolean(r.emailed),
      })),
    );
  });
  api.post("/contacted", async (req, res) => {
    if (
      !Number.isInteger(req.body?.id) ||
      typeof req.body.contacted !== "boolean"
    )
      return reject(res, 400);
    const change = await sql(
      "UPDATE site_enquiries SET contacted=? WHERE id=?",
      [req.body.contacted, req.body.id],
    );
    res.status(change.affectedRows ? 200 : 404).json(!!change.affectedRows);
  });
  api.post("/delete-enquiry", async (req, res) => {
    if (!Number.isInteger(req.body?.id)) return reject(res, 400);
    await sql("DELETE FROM site_enquiries WHERE id=?", [req.body.id]);
    res.json(true);
  });
  mountMedia(app, api, sql, directory);
  api.use((req, res) => reject(res, 404));
  api.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    console.error("Request failed", req.path, error.code || error.name);
    reject(res, error.code === "LIMIT_FILE_SIZE" ? 413 : error.status || 503);
  });
}
