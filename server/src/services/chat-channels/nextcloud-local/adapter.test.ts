import { createHmac } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import type { ChatInstance } from "chat";
import type { ChatSdkStatePersistence } from "../../chat-sdk-state.js";
import { NextcloudLocalAdapter, NextcloudLocalState } from "./adapter.js";
import { NextcloudLocalClient, type TalkMessage } from "./client.js";

const credentials = { baseUrl: "http://127.0.0.1:8080/", roomToken: "abcd1234", readerUser: "paperclip-reader", appPassword: "test", signingSecret: "s".repeat(64), botExternalId: `bot-${"a".repeat(40)}`, callbackUrl: "http://172.18.0.1:39101/api/chat-webhooks/test/nextcloud-local" };
const message = (id: number): TalkMessage => ({ id, token: credentials.roomToken, actorType: "users", actorId: "admin", actorDisplayName: "Admin", timestamp: 1700000000, message: `message ${id}`, messageType: "comment", systemMessage: "" });
function fixture() {
  const rows = new Map<string, { value: unknown; version: number; expiresAt: null }>();
  const persistence: ChatSdkStatePersistence = {
    read: async (scope, key) => rows.get(`${scope.companyId}:${scope.endpointId}:${key}`) ?? null,
    compareAndSet: async input => {
      const key = `${input.companyId}:${input.endpointId}:${input.key}`, prior = rows.get(key);
      if ((prior?.version ?? null) !== input.expectedVersion) return false;
      rows.set(key, { value: input.value, version: (prior?.version ?? 0) + 1, expiresAt: null }); return true;
    },
    deleteIfVersion: async () => false,
  };
  const state = new NextcloudLocalState({ companyId: "company", endpointId: "endpoint" }, persistence);
  const client = new NextcloudLocalClient(credentials);
  vi.spyOn(client, "inspectRoom").mockResolvedValue({ token: credentials.roomToken, displayName: "Agent", lastMessage: { id: 10 } });
  const changed = vi.fn();
  const adapter = new NextcloudLocalAdapter(client, state, "Agent", changed);
  const processMessage = vi.fn(async () => {});
  const chat = { processMessage } as unknown as ChatInstance;
  return { client, state, adapter, processMessage, chat, changed, persistence };
}
function webhook(id: number, token = credentials.roomToken) {
  const body = JSON.stringify({ type: "Create", actor: { id: "users/admin", name: "Admin" }, object: { id: String(id), name: "message", content: JSON.stringify({ message: `message ${id}`, parameters: {} }) }, target: { id: token }, published: "2023-11-14T22:13:20.000Z" });
  const random = "r".repeat(64), signature = createHmac("sha256", credentials.signingSecret).update(random + body).digest("hex");
  return new Request("http://localhost/callback", { method: "POST", headers: { "X-Nextcloud-Talk-Random": random, "X-Nextcloud-Talk-Signature": signature }, body });
}

describe("nextcloud-local durable intake and publication", () => {
  it("anchors the first connection without executing prior history", async () => {
    const f = fixture(); await f.adapter.initialize(f.chat);
    expect(await f.state.read("cursor")).toBe(10); expect(f.processMessage).not.toHaveBeenCalled();
  });
  it("acknowledges a durable callback then admits missing messages in provider order", async () => {
    const f = fixture(); await f.adapter.initialize(f.chat);
    expect((await f.adapter.handleWebhook(webhook(12))).status).toBe(202);
    expect(f.processMessage).not.toHaveBeenCalled(); expect(f.changed).toHaveBeenCalledOnce();
    expect(await f.state.read("pending")).toEqual([12]);
    vi.spyOn(f.client, "history").mockResolvedValue({ messages: [message(11), message(12)], cursor: 12 });
    await f.adapter.recover();
    expect(f.processMessage.mock.calls.map(call => (call as unknown[])[2]).map(raw => (raw as { id: string }).id)).toEqual(["11", "12"]);
    expect(await f.state.read("cursor")).toBe(12); expect(await f.state.read("pending")).toEqual([]);
  });
  it("retains the cursor and accepted callback when durable admission fails", async () => {
    const f = fixture(); await f.adapter.initialize(f.chat); await f.adapter.handleWebhook(webhook(11));
    vi.spyOn(f.client, "history").mockResolvedValue({ messages: [message(11)], cursor: 11 });
    f.processMessage.mockRejectedValueOnce(new Error("database unavailable"));
    await expect(f.adapter.recover()).rejects.toThrow("database unavailable");
    expect(await f.state.read("cursor")).toBe(10); expect(await f.state.read("pending")).toEqual([11]);
    await f.adapter.recover(); expect(await f.state.read("cursor")).toBe(11);
  });
  it("does not reset its cursor when the runtime restarts", async () => {
    const f = fixture(); await f.adapter.initialize(f.chat); await f.state.update<number>("cursor", () => 15);
    const restarted = new NextcloudLocalAdapter(f.client, new NextcloudLocalState({ companyId: "company", endpointId: "endpoint" }, f.persistence), "Agent");
    await restarted.initialize(f.chat); expect(await f.state.read("cursor")).toBe(15);
  });
  it("rejects a correctly signed event from another room", async () => {
    const f = fixture(); await f.adapter.initialize(f.chat);
    expect((await f.adapter.handleWebhook(webhook(12, "other123"))).status).toBe(403);
    expect(await f.state.read("pending")).toBeNull(); expect(f.changed).not.toHaveBeenCalled();
  });
  it("does not treat the reader or bot as a human request", () => {
    const f = fixture();
    expect(f.adapter.parseMessage({ ...message(11), actorId: credentials.readerUser }).author.isMe).toBe(true);
    expect(f.adapter.parseMessage({ ...message(12), actorType: "bots", actorId: credentials.botExternalId }).author.isBot).toBe(true);
  });
  it("allows identical text in distinct logical publications", async () => {
    const f = fixture(); const send = vi.spyOn(f.client, "send").mockResolvedValue(message(11));
    await f.adapter.publish(f.adapter.threadId, "Hello", "publication-1");
    await f.adapter.publish(f.adapter.threadId, "Hello", "publication-2");
    expect(send).toHaveBeenCalledTimes(2); expect(send.mock.calls[0][1]).not.toBe(send.mock.calls[1][1]);
  });
  it("correlates an uncertain send with history without sending twice", async () => {
    const f = fixture(); const send = vi.spyOn(f.client, "send").mockRejectedValue(new TypeError("connection reset"));
    await expect(f.adapter.publish(f.adapter.threadId, "Hello", "publication-1")).rejects.toThrow("connection reset");
    const referenceId = send.mock.calls[0][1];
    vi.spyOn(f.client, "history").mockResolvedValue({ messages: [{ ...message(11), actorType: "bots", actorId: credentials.botExternalId, referenceId }], cursor: 11 });
    expect((await f.adapter.publish(f.adapter.threadId, "Hello", "publication-1")).id).toBe("11");
    expect(send).toHaveBeenCalledOnce();
  });
  it("resolves a 201/null acknowledgement through the stable referenceId", async () => {
    const f = fixture(); const send = vi.spyOn(f.client, "send").mockResolvedValue(null);
    vi.spyOn(f.client, "history").mockImplementation(async after => {
      const referenceId = send.mock.calls[0][1];
      return { messages: [{ ...message(11), actorType: "bots", actorId: credentials.botExternalId, referenceId }], cursor: Math.max(after, 11) };
    });
    expect((await f.adapter.publish(f.adapter.threadId, "Hello", "publication-1")).id).toBe("11");
    expect(send).toHaveBeenCalledOnce();
    expect((await f.adapter.publish(f.adapter.threadId, "Hello", "publication-1")).id).toBe("11");
    expect(send).toHaveBeenCalledOnce();
  });
  it("keeps an unconfirmed 201/null send unknown when history cannot find it", async () => {
    const f = fixture(); const send = vi.spyOn(f.client, "send").mockResolvedValue(null);
    vi.spyOn(f.client, "history").mockResolvedValue({ messages: [], cursor: 10 });
    await expect(f.adapter.publish(f.adapter.threadId, "Hello", "publication-1")).rejects.toMatchObject({ code: "delivery_unknown" });
    await expect(f.adapter.publish(f.adapter.threadId, "Hello", "publication-1")).rejects.toMatchObject({ code: "delivery_unknown" });
    expect(send).toHaveBeenCalledOnce();
  });
  it("preserves an unknown send when history cannot confirm it", async () => {
    const f = fixture(); const send = vi.spyOn(f.client, "send").mockRejectedValue(new TypeError("connection reset"));
    await expect(f.adapter.publish(f.adapter.threadId, "Hello", "publication-1")).rejects.toThrow();
    vi.spyOn(f.client, "history").mockResolvedValue({ messages: [], cursor: 10 });
    await expect(f.adapter.publish(f.adapter.threadId, "Hello", "publication-1")).rejects.toMatchObject({ code: "delivery_unknown" });
    expect(send).toHaveBeenCalledOnce();
  });
});
