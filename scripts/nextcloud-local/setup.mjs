#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";

const { values } = parseArgs({ options: {
  directory: { type: "string", default: "/root/projects/nextcloud" }, company: { type: "string" }, agent: { type: "string" },
  user: { type: "string", multiple: true }, "callback-port": { type: "string", default: "39101" },
  "paperclip-url": { type: "string", default: "http://127.0.0.1:3100" }, "nextcloud-url": { type: "string", default: "http://127.0.0.1:8080/" },
} });
if (!values.company || !values.agent || !values.user?.length) throw new Error("Specify --company UUID --agent UUID --user USERNAME (repeat --user for additional participants)");
if (![values.company, values.agent].every(value => /^[0-9a-f-]{36}$/.test(value))) throw new Error("Company and Agent must be UUIDs");
const localOrigin = value => {
  const url = new URL(value);
  if (url.protocol !== "http:" || !["127.0.0.1", "localhost"].includes(url.hostname) || url.username || url.password || url.search || url.hash || url.pathname !== "/") throw new Error("This script accepts local HTTP origins only");
  return url.origin;
};
const paperclip = localOrigin(values["paperclip-url"]), nextcloud = localOrigin(values["nextcloud-url"]);
const directory = path.resolve(values.directory), composeFile = path.join(directory, "compose.yaml");
const port = Number(values["callback-port"]);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error("Invalid callback port");
const stateDirectory = path.join(directory, ".paperclip-nextcloud-local");
const manifestFile = path.join(stateDirectory, "resources.json");
mkdirSync(stateDirectory, { recursive: true, mode: 0o700 });
let resources = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, "utf8")) : {
  schemaVersion: 1, companyId: values.company, agentId: values.agent, users: values.user, readerUser: `workturn-${values.agent.slice(0, 8)}`,
};
if (resources.companyId !== values.company || resources.agentId !== values.agent || JSON.stringify(resources.users) !== JSON.stringify(values.user))
  throw new Error("Existing setup belongs to a different company, Agent or participant list; use a separate setup directory");
const save = () => writeFileSync(manifestFile, JSON.stringify(resources, null, 2) + "\n", { mode: 0o600 });
save();
function command(executable, args, input) {
  const result = spawnSync(executable, args, { cwd: directory, input, encoding: "utf8", maxBuffer: 4 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(`${executable} operation failed (step: ${resources.phase ?? "preflight"}); inspect the service locally. Secrets are not printed.`);
  return result.stdout;
}
const compose = args => command("docker", ["compose", "-f", composeFile, ...args]);
// Secrets travel through stdin, not command-line arguments or a plaintext manifest.
const occ = (args, environment = {}) => command("docker", ["compose", "-f", composeFile, "exec", "-T", "-u", "www-data", "app", "php", "-r",
  '$p=json_decode(stream_get_contents(STDIN),true,512,JSON_THROW_ON_ERROR); foreach($p["env"] as $k=>$v){putenv($k."=".$v);} $_SERVER["argv"]=array_merge(["occ"],$p["args"]); $_SERVER["argc"]=count($_SERVER["argv"]); $GLOBALS["argv"]=$_SERVER["argv"]; $GLOBALS["argc"]=$_SERVER["argc"]; require "/var/www/html/occ";'], JSON.stringify({ args, env: environment }));
async function api(route, method = "GET", body) {
  const response = await fetch(`${paperclip}/api${route}`, { method, redirect: "error", signal: AbortSignal.timeout(30_000),
    headers: { "Content-Type": "application/json", ...(process.env.PAPERCLIP_API_KEY ? { Authorization: `Bearer ${process.env.PAPERCLIP_API_KEY}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body) });
  if (!response.ok) throw new Error(`Workturn ${method} ${route} returned HTTP ${response.status}; setup resources are recorded for recovery`);
  return response.status === 204 ? null : response.json();
}
async function main() {
  resources.phase = "preflight"; save();
  const status = JSON.parse(occ(["status", "--output=json"]));
  if (status.maintenance || status.needsDbUpgrade || !status.installed) throw new Error("Nextcloud is not ready");
  const agent = await api(`/agents/${values.agent}`);
  if (agent.companyId !== values.company) throw new Error("Agent belongs to another company");
  const configuration = JSON.parse(compose(["config", "--format", "json"]));
  const appId = compose(["ps", "-q", "app"]).trim();
  const networks = JSON.parse(command("docker", ["inspect", appId, "--format", "{{json .NetworkSettings.Networks}}"]));
  const gateway = Object.values(networks).map(network => network.Gateway).find(value => /^(10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.)/.test(value));
  if (!gateway) throw new Error("Cannot identify the local Nextcloud Docker bridge gateway");
  if (!resources.endpointId) {
    const endpoint = await api(`/companies/${values.company}/chat-endpoints`, "POST", { provider: "nextcloud-local", assignedAgentId: values.agent, name: `nextcloud-local · ${agent.name}` });
    resources.endpointId = endpoint.id; resources.publicId = endpoint.publicId; save();
  }
  if (!resources.readerCreated) {
    resources.phase = "reader"; save();
    occ(["user:add", "--password-from-env", "--display-name", "Workturn Talk reader", resources.readerUser], { OC_PASS: randomBytes(32).toString("hex") });
    resources.readerCreated = true; save();
  }
  if (!resources.roomToken) {
    resources.phase = "conversation"; save();
    const output = occ(["talk:room:create", `Workturn · ${agent.name}`, "--user", resources.readerUser, "--owner", "admin", ...values.user.flatMap(user => ["--user", user]), "--message-expiration", "0"]);
    const token = /(?:token[: ]+|\/call\/)([a-z0-9]{4,30})/i.exec(output)?.[1];
    if (!token) throw new Error("Room was created, but its token could not be parsed. Inspect the created room before rerunning");
    resources.roomToken = token; save();
  }
  const callbackUrl = `http://${gateway}:${port}/api/chat-webhooks/${resources.publicId}/nextcloud-local`;
  if (resources.callbackUrl && resources.callbackUrl !== callbackUrl) throw new Error("The callback address changed; reconnect this same Bot after reviewing the bridge address");
  resources.callbackUrl = callbackUrl;
  if (resources.overrideFile && existsSync(resources.overrideFile)) command("docker", ["compose", "-f", composeFile, "-f", resources.overrideFile, "up", "-d", "nextcloud-local-callback"]);
  if (resources.configured) {
    await api(`/chat-endpoints/${resources.endpointId}/setup`, "POST", { action: "reconnect" });
    console.log(`Verified nextcloud-local endpoint ${resources.endpointId}. Open Access to manage identity links.`);
    return;
  }
  resources.phase = "credentials"; save();
  if (resources.botId) {
    occ(["talk:bot:uninstall", String(resources.botId)]);
    delete resources.botId; save();
  }
  const oldTokens = JSON.parse(occ(["user:auth-tokens:list", "--output=json", resources.readerUser]));
  for (const token of oldTokens.filter(token => token.name === `paperclip:${resources.endpointId}` || token.name === `workturn:${resources.endpointId}`))
    occ(["user:auth-tokens:delete", resources.readerUser, String(token.id)]);
  const tokenOutput = occ(["user:auth-tokens:add", "--no-interaction", "--name", `workturn:${resources.endpointId}`, resources.readerUser]);
  const appPassword = /app password:\s*([A-Za-z0-9]+)/.exec(tokenOutput)?.[1];
  if (!appPassword) throw new Error("Application password could not be obtained");
  resources.authTokenIds = JSON.parse(occ(["user:auth-tokens:list", "--output=json", resources.readerUser]))
    .filter(token => token.name === `workturn:${resources.endpointId}`).map(token => token.id); save();
  const signingSecret = randomBytes(32).toString("hex");
  const installed = occ(["talk:bot:install", "-f", "webhook", "-f", "response", "--no-setup", `Workturn · ${agent.name}`, signingSecret, callbackUrl]);
  resources.botId = Number(/ID:\s*(\d+)/i.exec(installed)?.[1]);
  if (!resources.botId) throw new Error("Bot registration did not return an ID");
  save();
  occ(["talk:bot:setup", String(resources.botId), resources.roomToken]);
  const callbackPath = `/api/chat-webhooks/${resources.publicId}/nextcloud-local`;
  writeFileSync(path.join(stateDirectory, "nginx.conf"), `server {\n listen ${gateway}:${port};\n access_log off;\n client_max_body_size 512k;\n location = ${callbackPath} {\n  limit_except POST { deny all; }\n  proxy_pass ${paperclip};\n  proxy_set_header Host ${new URL(paperclip).host};\n  proxy_read_timeout 5s;\n }\n location / { return 404; }\n}\n`, { mode: 0o600 });
  const overrideFile = path.join(directory, "compose.paperclip-nextcloud-local.json");
  writeFileSync(overrideFile, JSON.stringify({ services: { "nextcloud-local-callback": { image: configuration.services.web.image, restart: "unless-stopped", network_mode: "host", volumes: [`${path.join(stateDirectory, "nginx.conf")}:/etc/nginx/conf.d/default.conf:ro`] } } }, null, 2) + "\n", { mode: 0o600 });
  resources.overrideFile = overrideFile; resources.phase = "callback"; save();
  command("docker", ["compose", "-f", composeFile, "-f", overrideFile, "up", "-d", "nextcloud-local-callback"]);
  await api(`/chat-endpoints/${resources.endpointId}/setup`, "POST", { action: "configure", credentials: {
    baseUrl: `${nextcloud}/`, roomToken: resources.roomToken, readerUser: resources.readerUser, appPassword, signingSecret,
    botExternalId: `bot-${createHash("sha1").update(callbackUrl).digest("hex")}`, callbackUrl,
  } });
  const inventory = await api(`/chat-endpoints/${resources.endpointId}/resources`);
  const rows = Array.isArray(inventory) ? inventory : inventory.resources;
  await api(`/chat-endpoints/${resources.endpointId}/resources`, "PUT", { resources: rows.map(row => ({ id: row.id, enabled: true })) });
  resources.configured = true; resources.phase = "identity-and-test"; save();
  console.log(`Configured nextcloud-local endpoint ${resources.endpointId}. Open ${nextcloud}/call/${resources.roomToken}; send a message as admin, link that account in Workturn Access, then send a fresh test request.`);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
