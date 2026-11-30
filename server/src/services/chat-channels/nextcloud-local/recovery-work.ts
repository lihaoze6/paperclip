import { and, eq, inArray } from "drizzle-orm";
import { chatEndpoints, toolConnections, type Db } from "@paperclipai/db";
import type { createDeliveryWorkCoordinator } from "../../delivery-work-coordinator.js";
import { DELIVERY_QUEUES } from "../../delivery-work-notifications.js";
import type { EndpointRow } from "../runtime-types.js";
import type { ChatEndpointRuntime } from "../../voice/voice-runtime.js";
import { NextcloudLocalApiError } from "./client.js";
import { logActivity } from "../../activity-log.js";
import { NextcloudLocalAdapter } from "./adapter.js";

/** Startup, configuration and authenticated callbacks produce bounded catch-up obligations. */
export function createNextcloudLocalRecovery(db: Db, runtimeFor: (endpoint: EndpointRow) => Promise<ChatEndpointRuntime>) {
  const pending = new Set<string>();
  const retryAt = new Map<string, number>();
  let startup = true;
  let wake: (() => void) | undefined;
  const changed = (id: string) => { pending.add(id); retryAt.delete(id); wake?.(); };
  const next = () => pending.size ? Math.min(...[...pending].map(id => retryAt.get(id) ?? Date.now())) : null;
  function register(coordinator: ReturnType<typeof createDeliveryWorkCoordinator>, canRun: () => boolean) {
    const worker = coordinator.register(DELIVERY_QUEUES.chatNextcloudLocalRecovery, {
      retryMs: 5_000,
      pausePassiveMaintenance: true,
      onSettled(hints) { for (const id of hints ?? []) pending.add(id); },
      hasPending: async () => canRun() && (startup || [...pending].some(id => (retryAt.get(id) ?? 0) <= Date.now())),
      nextRunAt: next,
      nextRunAtOnError: next,
      run: async signal => {
        if (!canRun()) return;
        if (startup) {
          const rows = await db.select({ id: chatEndpoints.id }).from(chatEndpoints)
            .where(and(eq(chatEndpoints.provider, "nextcloud-local"), inArray(chatEndpoints.status, ["verifying", "active"])));
          rows.forEach(row => pending.add(row.id));
          startup = false;
        }
        for (const id of [...pending]) {
          signal.throwIfAborted();
          if (!canRun()) return;
          if ((retryAt.get(id) ?? 0) > Date.now()) continue;
          pending.delete(id);
          retryAt.delete(id);
          try {
            const [row] = await db.select({ endpoint: chatEndpoints }).from(chatEndpoints)
              .innerJoin(toolConnections, and(eq(toolConnections.id, chatEndpoints.connectionId), eq(toolConnections.companyId, chatEndpoints.companyId)))
              .where(and(eq(chatEndpoints.id, id), eq(chatEndpoints.provider, "nextcloud-local"), inArray(chatEndpoints.status, ["verifying", "active"]), eq(toolConnections.enabled, true), eq(toolConnections.status, "active")));
            if (!row) continue;
            const runtime = await runtimeFor(row.endpoint);
            const adapter = runtime.getProviderAdapter();
            if (!(adapter instanceof NextcloudLocalAdapter)) throw new Error("nextcloud-local recovery runtime unavailable");
            await adapter.client.verifyBot();
            await adapter.recover();
          } catch (error) {
            if (error instanceof NextcloudLocalApiError && [401, 403, 404].includes(error.status)) {
              await db.transaction(async tx => {
                const [endpoint] = await tx.update(chatEndpoints).set({ status: "attention", lastError: "nextcloud-local access changed; reconnect this connection", updatedAt: new Date() })
                  .where(and(eq(chatEndpoints.id, id), eq(chatEndpoints.provider, "nextcloud-local"), inArray(chatEndpoints.status, ["verifying", "active"])))
                  .returning({ companyId: chatEndpoints.companyId, connectionId: chatEndpoints.connectionId });
                if (!endpoint) return;
                await tx.update(toolConnections).set({ healthStatus: "failed", healthMessage: "nextcloud-local access changed; reconnect required", updatedAt: new Date() })
                  .where(and(eq(toolConnections.companyId, endpoint.companyId), eq(toolConnections.id, endpoint.connectionId)));
                await logActivity(tx as unknown as Db, { companyId: endpoint.companyId, actorType: "system", actorId: "nextcloud-local",
                  action: "chat.endpoint_attention", entityType: "chat_endpoint", entityId: id, details: { provider: "nextcloud-local", status: error.status } });
              });
              continue;
            }
            pending.add(id);
            const providerDelay = error instanceof NextcloudLocalApiError && error.retryAfter ? Number(error.retryAfter) * 1000 : 0;
            retryAt.set(id, Date.now() + Math.max(5_000, Number.isFinite(providerDelay) ? providerDelay : 0));
            throw error;
          }
        }
      },
      onStop() { wake = undefined; },
    });
    wake = worker.wake;
    return worker;
  }
  return { changed, register };
}
