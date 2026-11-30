import { conflict } from "../../../errors.js";
import { createHash } from "node:crypto";
import type { ChatProviderInventoryResult } from "../../chat-provider-inventory.js";
import { NextcloudLocalClient } from "./client.js";

export async function verifyNextcloudLocalCredentials(credentials: Record<string, string>, fetchImpl: typeof fetch) {
  const client = new NextcloudLocalClient(credentials, fetchImpl);
  if (client.credentials.botExternalId !== `bot-${createHash("sha1").update(client.credentials.callbackUrl).digest("hex")}`) throw new Error("nextcloud-local Bot identity does not match its registered callback URL");
  await client.verifyBot();
  const room = await client.inspectRoom();
  return { providerAccountId: new URL(client.credentials.baseUrl).origin, providerAccountLabel: "nextcloud-local",
    botExternalId: client.credentials.botExternalId, botUsername: room.displayName, botLabel: room.displayName };
}

export async function prepareNextcloudLocalInventory(credentials: Record<string, string>, fetchImpl: typeof fetch) {
  const client = new NextcloudLocalClient(credentials, fetchImpl);
  const room = await client.inspectRoom();
  const inventory: ChatProviderInventoryResult = { provider: "nextcloud-local", resources: [{
    providerResourceId: `nextcloud-local:${room.token}`, type: "channel", label: room.displayName,
    providerUrl: new URL(`/call/${room.token}`, client.credentials.baseUrl).toString(),
  }] };
  return { credentials, inventory };
}

export function assertNextcloudLocalIdentityUnchanged(current: Record<string, string>, next: Record<string, string>) {
  if (["baseUrl", "roomToken", "readerUser", "botExternalId", "callbackUrl"].some(key => current[key] !== next[key]))
    throw conflict("A different nextcloud-local identity or conversation requires a new connection");
}
