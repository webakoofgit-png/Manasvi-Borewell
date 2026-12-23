import { mkdir, appendFile } from "node:fs/promises";
import { homedir } from "node:os";
import { resolve, join } from "node:path";
import { validate } from "./src/enquiries.js";
import pages from "./src/content.json" with { type: "json" };
const services = pages.index.cards.map((card) => card[2]);
export const defaultDir = resolve(
  process.env.LEAD_DIR || join(homedir(), ".manasvi-borewell"),
);
export function createApi(dir = defaultDir, notify = null) {
  const attempts = new Map();
  return async function api(req, res) {
    const reply = (status) => {
      res.writeHead(status, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      });
      res.end(JSON.stringify({ saved: status === 201 }));
    };
    if (req.method !== "POST") return reply(405);
    if (req.headers["content-type"]?.split(";")[0] !== "application/json")
      return reply(415);
    if (req.headers["sec-fetch-site"] === "cross-site") return reply(403);
    const ip = req.socket.remoteAddress;
    const now = Date.now();
    for (const [key, v] of attempts) if (v.until <= now) attempts.delete(key);
    const counter = attempts.get(ip) || { until: now + 60000, count: 0 };
    attempts.set(ip, counter);
    if (++counter.count > 30) return reply(429);
    let data;
    try {
      let body = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 8192) return reply(413);
      }
      data = validate(JSON.parse(body), services);
    } catch {
      return reply(400);
    }
    if (!data) return reply(400);
    const record = { createdAt: new Date().toISOString(), ...data };
    try {
      await mkdir(dir, { recursive: true, mode: 0o700 });
      await appendFile(
        join(dir, "enquiries.jsonl"),
        JSON.stringify(record) + "\n",
        { mode: 0o600, flush: true },
      );
    } catch {
      return reply(503);
    }
    reply(201);
    if (notify) {
      try {
        await notify(record);
      } catch {
        console.error(
          "Enquiry saved at %s but email failed. Check the enquiry log.",
          record.createdAt,
        );
      }
    }
  };
}
