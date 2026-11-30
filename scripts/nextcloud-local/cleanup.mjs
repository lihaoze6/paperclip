#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
const { values } = parseArgs({ options: { directory: { type: "string", default: "/root/projects/nextcloud" }, "paperclip-url": { type: "string", default: "http://127.0.0.1:3100" } } });
const directory = path.resolve(values.directory);
const file = path.join(directory, ".paperclip-nextcloud-local/resources.json");
const resources = JSON.parse(readFileSync(file, "utf8"));
if (resources.schemaVersion !== 1 || !/^[0-9a-f-]{36}$/.test(resources.endpointId) || !/^(?:paperclip|workturn)-[0-9a-f]{8}$/.test(resources.readerUser))
  throw new Error("Unrecognized resource manifest; refusing cleanup");
const origin = new URL(values["paperclip-url"]);
if (origin.protocol !== "http:" || !["127.0.0.1", "localhost"].includes(origin.hostname)) throw new Error("Use a local Workturn URL");
function docker(args) {
  const result = spawnSync("docker", ["compose", "-f", path.join(directory, "compose.yaml"), ...args], { encoding: "utf8", cwd: directory });
  if (result.status !== 0) throw new Error("Cleanup stopped; inspect the recorded resource locally before retrying");
}
async function main() {
  if (resources.phase === "removed") { console.log("nextcloud-local resources are already disconnected."); return; }
  const response = await fetch(`${origin.origin}/api/chat-endpoints/${resources.endpointId}/setup`, { method: "POST", redirect: "error", headers: { "Content-Type": "application/json", ...(process.env.PAPERCLIP_API_KEY ? { Authorization: `Bearer ${process.env.PAPERCLIP_API_KEY}` } : {}) }, body: JSON.stringify({ action: "remove" }) });
  if (!response.ok) throw new Error(`Workturn disconnect returned HTTP ${response.status}`);
  if (resources.botId) {
    docker(["exec", "-T", "-u", "www-data", "app", "php", "occ", "talk:bot:uninstall", String(resources.botId)]);
    delete resources.botId; writeFileSync(file, JSON.stringify(resources, null, 2) + "\n", { mode: 0o600 });
  }
  docker(["exec", "-T", "-u", "www-data", "app", "php", "occ", "user:disable", resources.readerUser]);
  if (resources.overrideFile) docker(["-f", resources.overrideFile, "stop", "nextcloud-local-callback"]);
  resources.phase = "removed"; writeFileSync(file, JSON.stringify(resources, null, 2) + "\n", { mode: 0o600 });
  console.log("Disconnected nextcloud-local; its dedicated reader is disabled. Conversation history and existing employee accounts were preserved.");
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
