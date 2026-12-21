import { open } from "node:fs/promises";
import { join } from "node:path";
import { defaultDir } from "../api.js";

const file = join(defaultDir, "enquiries.jsonl");
const recent = [];
try {
  const handle = await open(file);
  try {
    for await (const line of handle.readLines()) {
      if (!line.trim()) continue;
      recent.push(JSON.parse(line));
      if (recent.length > 20) recent.shift();
    }
  } finally {
    await handle.close();
  }
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
if (!recent.length) console.log("No enquiries found in " + file);
for (const item of recent.reverse()) console.log(JSON.stringify(item, null, 2));
