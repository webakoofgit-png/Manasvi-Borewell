import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";
import express from "express";
import { connect, mountBackend } from "../backend.js";

// Opt-in, local Windows development profile. All credentials stay outside the Vite root.
export async function installLocalBackend(server, directory) {
  const env = JSON.parse(
    await readFile(join(directory, "settings.json"), "utf8"),
  );
  const data = join(directory, "data");
  env.MYSQL_SERVER_KEY = await readFile(join(data, "public_key.pem"));
  const pool = connect(env);
  server.httpServer?.once("close", () => pool.end());
  try {
    await pool.query("SELECT 1");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    const child = spawn(
      env.bin,
      [
        "--no-defaults",
        "--datadir=" + data,
        "--skip-networking",
        "--enable-named-pipe",
        "--socket=" + env.pipe,
        "--mysqlx=0",
        "--secure-file-priv=NULL",
        "--log-error=" + join(directory, "server.log"),
      ],
      { windowsHide: true, detached: true, stdio: "ignore" },
    );
    let problem;
    child.once("error", (err) => {
      problem = err;
    });
    child.unref();
    for (let attempt = 0; ; attempt++) {
      await wait(400);
      if (problem) throw problem;
      try {
        await pool.query("SELECT 1");
        break;
      } catch (err) {
        if (attempt >= 60 || err.code !== "ENOENT") throw err;
      }
    }
  }
  const app = express();
  app.disable("x-powered-by");
  await mountBackend(app, env, pool, null);
  server.middlewares.use((req, res, next) => {
    if (/^\/(api|uploads)\//.test(req.url)) return app(req, res, next);
    next();
  });
}
