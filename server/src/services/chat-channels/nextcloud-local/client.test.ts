import { createHmac } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { NextcloudLocalClient, nextcloudLocalCredentialsSchema } from "./client.js";

export const credentials = {
  baseUrl: "http://127.0.0.1:8080/", roomToken: "abcd1234", readerUser: "paperclip-reader",
  appPassword: "test-app-password", signingSecret: "s".repeat(64), botExternalId: `bot-${"a".repeat(40)}`,
  callbackUrl: "http://172.18.0.1:39101/api/chat-webhooks/test/nextcloud-local",
};
const raw = { id: 10, token: "abcd1234", actorType: "users", actorId: "alice", actorDisplayName: "Alice", timestamp: 1700000000, message: "Hello", messageType: "comment" };

describe("nextcloud-local provider boundary", () => {
  it.each(["https://example.com/", "http://169.254.169.254/", "http://127.0.0.1.evil/", "http://user:password@127.0.0.1:8080/", "http://127.0.0.1:8080/path"])("rejects an unrelated target %s", baseUrl => {
    expect(nextcloudLocalCredentialsSchema.safeParse({ ...credentials, baseUrl }).success).toBe(false);
  });
  it("authenticates exact webhook bytes", () => {
    const client = new NextcloudLocalClient(credentials);
    const random = "r".repeat(64), body = '{"type":"Create"}';
    const signature = createHmac("sha256", credentials.signingSecret).update(random + body).digest("hex");
    const headers = new Headers({ "X-Nextcloud-Talk-Random": random, "X-Nextcloud-Talk-Signature": signature });
    expect(client.verifyWebhook(headers, body)).toBe(true);
    expect(client.verifyWebhook(headers, body + " ")).toBe(false);
    headers.set("X-Nextcloud-Talk-Signature", "x".repeat(64));
    expect(client.verifyWebhook(headers, body)).toBe(false);
  });
  it("signs outgoing message text rather than its JSON envelope and does not send reader credentials", async () => {
    const request = vi.fn(async (_url: unknown, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      const body = JSON.parse(String(init?.body));
      expect(headers.get("authorization")).toBeNull();
      expect(headers.get("X-Nextcloud-Talk-Bot-Signature")).toBe(createHmac("sha256", credentials.signingSecret)
        .update(headers.get("X-Nextcloud-Talk-Bot-Random")! + body.message).digest("hex"));
      expect(init?.redirect).toBe("error");
      return Response.json({ ocs: { data: raw } }, { status: 201 });
    });
    await new NextcloudLocalClient(credentials, request as typeof fetch).send("test", "reference");
    expect(request).toHaveBeenCalledOnce();
  });
  it("accepts the official 201 acknowledgement with null data", async () => {
    const request = vi.fn(async () => Response.json({ ocs: { meta: { status: "ok", statuscode: 201 }, data: null } }, { status: 201 }));
    await expect(new NextcloudLocalClient(credentials, request as typeof fetch).send("test", "reference")).resolves.toBeNull();
  });
  it("does not advance cursor from a cross-room response", async () => {
    const request = vi.fn(async () => Response.json({ ocs: { data: [{ ...raw, token: "another" }] } }, { headers: { "X-Chat-Last-Given": "20" } }));
    await expect(new NextcloudLocalClient(credentials, request).history(9)).rejects.toThrow("crossed room");
  });
  it("preserves the provider cursor even for invisible messages", async () => {
    const request = vi.fn(async (_url: unknown, init?: RequestInit) => {
      expect(new Headers(init?.headers).get("authorization")).toMatch(/^Basic /);
      return Response.json({ ocs: { data: [] } }, { headers: { "X-Chat-Last-Given": "15" } });
    });
    expect(await new NextcloudLocalClient(credentials, request).history(9)).toEqual({ messages: [], cursor: 15 });
  });
});
