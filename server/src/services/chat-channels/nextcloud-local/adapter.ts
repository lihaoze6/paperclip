import { createHash, randomUUID } from "node:crypto";
import { Message, parseMarkdown, stringifyMarkdown, type Adapter, type AdapterPostableMessage, type ChatInstance, type FormattedContent, type WebhookOptions } from "chat";
import { z } from "zod";
import type { ChatSdkStatePersistence, ChatSdkStateScope } from "../../chat-sdk-state.js";
import { NextcloudLocalClient, NextcloudLocalApiError, type TalkMessage } from "./client.js";

const webhookSchema = z.object({
  type: z.string(),
  actor: z.object({ id: z.string(), name: z.string().optional() }).optional(),
  object: z.object({ id: z.string().optional(), name: z.string().optional(), content: z.string().optional() }),
  target: z.object({ id: z.string() }).optional(), published: z.string().optional(),
});

/** This store's only owner is the local Talk adapter; all keys remain endpoint scoped. */
export class NextcloudLocalState {
  constructor(private readonly scope: ChatSdkStateScope, private readonly persistence: ChatSdkStatePersistence) {}
  async read<T>(key: string): Promise<T | null> {
    const row = await this.persistence.read(this.scope, `nextcloud-local:${key}`);
    return row ? row.value as T : null;
  }
  async update<T>(key: string, change: (current: T | null) => T): Promise<T> {
    for (let attempt = 0; attempt < 32; attempt++) {
      const storageKey = `nextcloud-local:${key}`;
      const row = await this.persistence.read(this.scope, storageKey);
      const value = change(row ? row.value as T : null);
      if (await this.persistence.compareAndSet({ ...this.scope, key: storageKey, expectedVersion: row?.version ?? null, expiresAt: null, value })) return value;
    }
    throw new Error("nextcloud-local state changed concurrently");
  }
}

function textOf(message: AdapterPostableMessage): string {
  if (typeof message === "string") return message;
  if ("markdown" in message) return message.markdown;
  if ("raw" in message) return message.raw;
  if ("ast" in message) return stringifyMarkdown(message.ast);
  if ("fallbackText" in message && message.fallbackText) return message.fallbackText;
  throw new Error("nextcloud-local requires a text publication");
}

export class NextcloudLocalAdapter implements Adapter<string, TalkMessage> {
  readonly name = "nextcloud-local";
  readonly lockScope = "channel" as const;
  readonly botUserId: string;
  private chat?: ChatInstance;
  private closed = false;
  private recovery?: Promise<void>;
  readonly userName: string;
  constructor(readonly client: NextcloudLocalClient, readonly state: NextcloudLocalState, userName: string,
    private readonly requestRecovery: () => void = () => {}) {
    this.botUserId = client.credentials.botExternalId;
    this.userName = userName;
  }
  get threadId() { return `nextcloud-local:${this.client.credentials.roomToken}`; }
  channelIdFromThreadId(id: string) { this.decodeThreadId(id); return id; }
  decodeThreadId(id: string) {
    if (id !== this.threadId) throw new Error("nextcloud-local conversation is outside the configured room");
    return this.client.credentials.roomToken;
  }
  encodeThreadId(token: string) { const id = `nextcloud-local:${token}`; this.decodeThreadId(id); return id; }
  async initialize(chat: ChatInstance) {
    this.chat = chat;
    if (await this.state.read<number>("cursor") === null) {
      const room = await this.client.inspectRoom();
      await this.state.update<number>("cursor", current => current ?? room.lastMessage?.id ?? 0);
    }
  }
  async disconnect() { this.closed = true; await this.recovery?.catch(() => {}); }
  isDM() { return false; }
  async fetchThread(id: string) {
    this.decodeThreadId(id);
    return { id, channelId: id, isDM: false, metadata: {} };
  }
  async fetchChannelInfo(id: string) {
    this.decodeThreadId(id);
    const room = await this.client.inspectRoom();
    return { id, name: room.displayName, isDM: false, metadata: {} };
  }
  parseMessage(raw: TalkMessage) {
    if (raw.token !== this.client.credentials.roomToken) throw new Error("nextcloud-local message crossed room boundary");
    const userId = `${raw.actorType}/${raw.actorId}`;
    return new Message({ id: String(raw.id), threadId: this.threadId, text: raw.message, formatted: parseMarkdown(raw.message), raw,
      attachments: [], author: { userId, userName: raw.actorId, fullName: raw.actorDisplayName, isBot: raw.actorType === "bots",
        isMe: raw.actorId === this.botUserId || raw.actorId === this.client.credentials.readerUser,
        isSystem: raw.actorType !== "users" || raw.messageType !== "comment" || !!raw.systemMessage },
      metadata: { dateSent: new Date(raw.timestamp * 1000), edited: false } });
  }
  async fetchMessages(id: string) {
    this.decodeThreadId(id);
    // History recovery owns its cursor; SDK context reads must not advance it.
    const cursor = await this.state.read<number>("cursor");
    const page = await this.client.history(Math.max(0, cursor ?? 0));
    return { messages: page.messages.map(message => this.parseMessage(message)) };
  }
  async handleWebhook(request: Request, _options?: WebhookOptions): Promise<Response> {
    if (this.closed || !this.chat) return new Response("Unavailable", { status: 503 });
    const body = await request.text();
    if (Buffer.byteLength(body) > 512 * 1024) return new Response("Too large", { status: 413 });
    if (!this.client.verifyWebhook(request.headers, body)) return new Response("Invalid signature", { status: 401 });
    let event: z.infer<typeof webhookSchema>;
    try { event = webhookSchema.parse(JSON.parse(body)); } catch { return new Response("Invalid event", { status: 400 }); }
    const token = event.target?.id ?? event.object.id;
    if (token !== this.client.credentials.roomToken) return new Response("Wrong room", { status: 403 });
    if (event.type === "Create" && event.actor && event.object.content && event.object.name === "message") {
      const content = z.object({ message: z.string(), parameters: z.unknown().optional() }).parse(JSON.parse(event.object.content));
      const id = Number(event.object.id);
      const timestamp = Date.parse(event.published ?? "");
      if (!Number.isSafeInteger(id) || id < 1 || !Number.isFinite(timestamp)) return new Response("Invalid message identity", { status: 400 });
      const [actorType, ...actorId] = event.actor.id.split("/");
      const raw: TalkMessage = { id, token, actorType, actorId: actorId.join("/"), actorDisplayName: event.actor.name ?? actorId.join("/"),
        message: content.message, messageParameters: content.parameters, messageType: "comment", systemMessage: "", timestamp: timestamp / 1000 };
      // Preserve the authenticated message before acknowledging. Recovery owns ordered admission.
      await this.state.update<TalkMessage>(`inbound:${id}`, current => current ?? raw);
      await this.state.update<number[]>("pending", current => {
        const ids = [...new Set([...(current ?? []), id])];
        if (ids.length > 2048) throw new Error("nextcloud-local ingress backlog is full");
        return ids.sort((a, b) => a - b);
      });
    }
    this.requestRecovery();
    return new Response("Accepted", { status: 202 });
  }
  async recover(): Promise<void> {
    if (this.recovery) return this.recovery;
    this.recovery = this.recoverPages().finally(() => { this.recovery = undefined; });
    return this.recovery;
  }
  private async recoverPages() {
    if (this.closed || !this.chat) return;
    let cursor = await this.state.read<number>("cursor");
    if (cursor === null) throw new Error("nextcloud-local cursor is not initialized");
    for (let pageNumber = 0; pageNumber < 100; pageNumber++) {
      if (this.closed) return;
      const page = await this.client.history(cursor);
      const accepted = await this.state.read<number[]>("pending") ?? [];
      const upper = page.cursor > cursor ? page.cursor : Math.max(cursor, ...accepted);
      const messages = new Map(page.messages.map(raw => [raw.id, raw]));
      for (const id of accepted.filter(id => id <= upper)) {
        const raw = await this.state.read<TalkMessage>(`inbound:${id}`);
        if (raw && !messages.has(id)) messages.set(id, raw);
      }
      for (const raw of [...messages.values()].sort((a, b) => a.id - b.id)) {
        if (this.closed) return;
        await this.chat.processMessage(this, this.threadId, this.parseMessage(raw));
      }
      await this.state.update<number[]>("pending", current => (current ?? []).filter(id => !messages.has(id)));
      const previous: number = cursor;
      cursor = await this.state.update<number>("cursor", current => Math.max(current ?? previous, page.cursor));
      if (page.cursor <= previous || page.messages.length < 100) return;
    }
    throw new Error("nextcloud-local catch-up needs another bounded pass");
  }
  private async findPublication(referenceId: string, after: number): Promise<TalkMessage | null> {
    let cursor = after;
    for (let pageNumber = 0; pageNumber < 100; pageNumber++) {
      const page = await this.client.history(cursor);
      const found = page.messages.find(raw => raw.referenceId === referenceId && raw.actorId === this.botUserId);
      if (found) return found;
      if (page.cursor <= cursor || page.messages.length < 100) return null;
      cursor = page.cursor;
    }
    throw new Error("nextcloud-local publication reconciliation needs another bounded pass");
  }
  async publish(id: string, text: string, publicationId: string) {
    this.decodeThreadId(id);
    if (this.closed) throw new Error("nextcloud-local runtime is retired");
    const key = `send:${publicationId}`;
    const digest = createHash("sha256").update(text).digest("hex");
    type Receipt = { digest: string; id?: string; uncertain: boolean; referenceId: string; after: number };
    let prior = await this.state.read<Receipt>(key);
    if (prior && prior.digest !== digest) throw new Error("nextcloud-local publication content changed");
    if (prior?.id) return { id: prior.id, threadId: id, raw: {} as TalkMessage };
    if (prior?.uncertain) {
      const found = await this.findPublication(prior.referenceId, prior.after);
      if (found) {
        await this.state.update<Receipt>(key, () => ({ ...prior!, id: String(found.id), uncertain: false }));
        return { id: String(found.id), threadId: id, raw: found };
      }
      throw Object.assign(new Error("nextcloud-local delivery outcome is unknown; review before retrying"), { code: "delivery_unknown" });
    }
    const room = await this.client.inspectRoom();
    const receipt: Receipt = { digest, uncertain: true, referenceId: createHash("sha256").update(publicationId).digest("hex"), after: room.lastMessage?.id ?? 0 };
    prior = await this.state.update<Receipt>(key, current => current ?? receipt);
    if (prior.id) return { id: prior.id, threadId: id, raw: {} as TalkMessage };
    try {
      const raw = await this.client.send(text, prior.referenceId) ?? await this.findPublication(prior.referenceId, prior.after);
      // A successful 201/null acknowledgement still needs a provider message
      // ID. If history cannot confirm the stable referenceId, the receipt stays
      // uncertain rather than risking an automatic duplicate send.
      if (!raw) throw Object.assign(new Error("nextcloud-local delivery outcome is unknown; review before retrying"), { code: "delivery_unknown" });
      await this.state.update<Receipt>(key, () => ({ ...prior!, id: String(raw.id), uncertain: false }));
      return { id: String(raw.id), threadId: id, raw };
    } catch (error) {
      if (error instanceof NextcloudLocalApiError && error.status >= 400 && error.status < 500) {
        await this.state.update<Receipt>(key, () => ({ ...prior!, uncertain: false }));
      }
      throw error;
    }
  }
  async postMessage(id: string, message: AdapterPostableMessage) {
    return this.publish(id, textOf(message), randomUUID());
  }
  renderFormatted(content: FormattedContent) { return stringifyMarkdown(content); }
  async startTyping() { /* No typing capability is advertised. */ }
  async addReaction(): Promise<never> { throw new Error("nextcloud-local reactions are not supported"); }
  async removeReaction(): Promise<never> { throw new Error("nextcloud-local reactions are not supported"); }
  async editMessage(): Promise<never> { throw new Error("nextcloud-local editing is not supported"); }
  async deleteMessage(): Promise<never> { throw new Error("nextcloud-local deletion is not supported"); }
}
