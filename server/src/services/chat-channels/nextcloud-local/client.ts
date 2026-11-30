import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { z } from "zod";

/** Only this local connector may use the operator's loopback Nextcloud service. */
export const nextcloudLocalCredentialsSchema = z.object({
  baseUrl: z.string().url().refine((value) => {
    const url = new URL(value);
    return url.protocol === "http:" && ["127.0.0.1", "localhost"].includes(url.hostname)
      && !url.username && !url.password && url.pathname === "/" && !url.search && !url.hash;
  }, "Use the local Nextcloud HTTP origin, for example http://127.0.0.1:8080/"),
  roomToken: z.string().regex(/^[a-z0-9]{4,30}$/),
  readerUser: z.string().min(1).max(255),
  appPassword: z.string().min(1),
  signingSecret: z.string().min(40).max(128),
  botExternalId: z.string().regex(/^bot-[a-f0-9]{40}$/),
  callbackUrl: z.string().url(),
});
export type NextcloudLocalCredentials = z.infer<typeof nextcloudLocalCredentialsSchema>;

export const talkMessageSchema = z.object({
  id: z.number().int().positive(), token: z.string(), actorType: z.string(),
  actorId: z.string(), actorDisplayName: z.string(), timestamp: z.number(),
  message: z.string(), messageType: z.string(), systemMessage: z.string().default(""),
  referenceId: z.string().optional(),
  messageParameters: z.unknown().optional(),
});
export type TalkMessage = z.infer<typeof talkMessageSchema>;

export class NextcloudLocalApiError extends Error {
  readonly headers: Headers;
  constructor(readonly status: number, readonly retryAfter: string | null) {
    super(`nextcloud-local API returned HTTP ${status}`);
    this.headers = new Headers(retryAfter ? { "Retry-After": retryAfter } : {});
  }
}

export class NextcloudLocalClient {
  readonly credentials: NextcloudLocalCredentials;
  constructor(credentials: unknown, private readonly fetchImpl: typeof fetch = fetch) {
    this.credentials = nextcloudLocalCredentialsSchema.parse(credentials);
  }
  private async request(path: string, init: RequestInit = {}, botMessage?: string) {
    const headers = new Headers(init.headers);
    headers.set("Accept", "application/json");
    headers.set("OCS-APIRequest", "true");
    if (botMessage === undefined) {
      headers.set("Authorization", `Basic ${Buffer.from(`${this.credentials.readerUser}:${this.credentials.appPassword}`).toString("base64")}`);
    } else {
      const random = randomBytes(32).toString("hex");
      headers.set("X-Nextcloud-Talk-Bot-Random", random);
      headers.set("X-Nextcloud-Talk-Bot-Signature", createHmac("sha256", this.credentials.signingSecret).update(random + botMessage).digest("hex"));
    }
    const response = await this.fetchImpl(new URL(`/ocs/v2.php/${path}`, this.credentials.baseUrl), {
      ...init, headers, redirect: "error", signal: init.signal ?? AbortSignal.timeout(10_000),
    });
    if (!response.ok && response.status !== 304) throw new NextcloudLocalApiError(response.status, response.headers.get("Retry-After"));
    return response;
  }
  async verifyBot() {
    const token = this.credentials.roomToken;
    const response = await this.request("apps/spreed/api/v1/bot/ask-features", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }),
    }, token);
    const result = z.object({ ocs: z.object({ data: z.object({ features: z.number().int() }) }) }).parse(await response.json());
    if ((result.ocs.data.features & 3) !== 3) throw new Error("nextcloud-local Bot must enable webhook and response features");
  }
  async inspectRoom() {
    const response = await this.request(`apps/spreed/api/v4/room/${this.credentials.roomToken}`);
    const result = z.object({ ocs: z.object({ data: z.object({ token: z.string(), displayName: z.string(), lastMessage: z.object({ id: z.number().int() }).nullable().optional() }) }) }).parse(await response.json());
    if (result.ocs.data.token !== this.credentials.roomToken) throw new Error("Nextcloud returned a different room");
    return result.ocs.data;
  }
  async history(after: number) {
    const query = new URLSearchParams({ lookIntoFuture: "1", timeout: "0", lastKnownMessageId: String(after), limit: "100", setReadMarker: "0", noStatusUpdate: "1", markNotificationsAsRead: "0" });
    const response = await this.request(`apps/spreed/api/v1/chat/${this.credentials.roomToken}?${query}`);
    if (response.status === 304) return { messages: [] as TalkMessage[], cursor: after };
    const { ocs } = z.object({ ocs: z.object({ data: z.array(talkMessageSchema) }) }).parse(await response.json());
    if (ocs.data.some(message => message.token !== this.credentials.roomToken)) throw new Error("Nextcloud history crossed room boundary");
    const cursor = Number(response.headers.get("X-Chat-Last-Given"));
    if (!Number.isSafeInteger(cursor) || cursor < after) throw new Error("Invalid Nextcloud history cursor");
    return { messages: ocs.data.sort((a, b) => a.id - b.id), cursor };
  }
  async send(message: string, referenceId: string) {
    const response = await this.request(`apps/spreed/api/v1/bot/${this.credentials.roomToken}/message`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message, referenceId }),
    }, message);
    const data = z.object({ ocs: z.object({ data: z.unknown() }) }).parse(await response.json()).ocs.data;
    // The deployed Talk Bot API acknowledges a successful send with HTTP 201
    // and `data: null`; it does not return the created message. The adapter
    // resolves the provider message ID from history by its stable referenceId.
    if (data === null) {
      if (response.status !== 201) throw new Error("nextcloud-local Bot returned an unexpected empty response");
      return null;
    }
    return talkMessageSchema.parse(data);
  }
  verifyWebhook(headers: Headers, body: string): boolean {
    const random = headers.get("X-Nextcloud-Talk-Random") ?? "";
    const signature = headers.get("X-Nextcloud-Talk-Signature") ?? "";
    if (!/^[a-f0-9]{64}$/i.test(signature) || random.length < 32 || random.length > 128) return false;
    const expected = createHmac("sha256", this.credentials.signingSecret).update(random + body).digest();
    return timingSafeEqual(expected, Buffer.from(signature, "hex"));
  }
}
