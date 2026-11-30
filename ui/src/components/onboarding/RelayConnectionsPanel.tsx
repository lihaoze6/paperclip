import { useMemo, useRef } from "react";
import { useTranslation as useUiTranslation } from "@/i18n";
import { Network } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  isAiConnectionCompatible,
  type AiConnectionBinding,
  type AiManagedConnectionSummary,
  type AiProviderRouting,
} from "@paperclipai/shared";
import { aiConnectionsApi } from "@/api/ai-connections";
import { Button } from "@/components/ui/button";
import { OnboardingGatewaySetup } from "./OnboardingGatewaySetup";

export type RelayProtocol = Extract<AiProviderRouting["protocol"], "responses" | "messages">;
export type RelayAdapterType = "codex_local" | "claude_local";

export type RelaySelection = {
  companyId: string;
  adapterType: RelayAdapterType;
  protocol: RelayProtocol;
  binding: AiConnectionBinding;
};

const RELAY_GROUPS = [
  { protocol: "messages" as const, adapterType: "claude_local" as const, label: "Claude · Messages" },
  { protocol: "responses" as const, adapterType: "codex_local" as const, label: "Codex · Responses" },
];
const EMPTY_CONNECTIONS: readonly AiManagedConnectionSummary[] = [];

function relayBinding(connection: AiManagedConnectionSummary): AiConnectionBinding {
  return {
    provider: connection.provider,
    method: "api_key",
    mode: connection.ownership === "shared" ? "shared" : "delegated",
    connectionId: connection.id,
    grantId: connection.grantId,
  };
}

function isSelected(selection: RelaySelection | undefined, connection: AiManagedConnectionSummary) {
  return Boolean(selection && "connectionId" in selection.binding
    && selection.binding.connectionId === connection.id
    && selection.binding.grantId === connection.grantId);
}

export function RelayConnectionsPanel({
  companyId,
  agentId,
  environmentId,
  adapterType,
  availableAdapterTypes,
  selection,
  lookupFailed,
  connectionRefreshing,
  onRetry,
  onClear,
  onSelect,
  disabled = false,
}: {
  companyId: string;
  agentId?: string;
  environmentId?: string;
  adapterType: RelayAdapterType;
  availableAdapterTypes: readonly RelayAdapterType[];
  selection?: RelaySelection;
  lookupFailed?: boolean;
  connectionRefreshing?: boolean;
  onRetry?: () => void;
  onClear?: () => void;
  onSelect: (selection: RelaySelection) => void;
  disabled?: boolean;
}) {
  const { t: uiT } = useUiTranslation();
  const queryClient = useQueryClient();
  const accounts = useQuery({
    queryKey: ["ai-connections", companyId],
    queryFn: () => aiConnectionsApi.list(companyId),
  });
  const connections = accounts.data?.connections ?? EMPTY_CONNECTIONS;
  const availableAdapterTypeSet = useMemo(
    () => new Set(availableAdapterTypes),
    [availableAdapterTypes],
  );
  const { groups, hiddenCount } = useMemo(() => {
    const groups = RELAY_GROUPS
      .filter(group => availableAdapterTypeSet.has(group.adapterType))
      .map(group => ({ ...group, connections: [] as AiManagedConnectionSummary[] }));
    const groupByProtocol = new Map<AiProviderRouting["protocol"], (typeof groups)[number]>();
    for (const group of groups) groupByProtocol.set(group.protocol, group);

    let hiddenCount = 0;
    for (const connection of connections) {
      if (connection.routing?.kind !== "gateway") continue;
      const group = groupByProtocol.get(connection.routing.protocol);
      if (group && connection.status === "connected"
        && isAiConnectionCompatible(connection, group.adapterType)) {
        group.connections.push(connection);
      } else {
        hiddenCount += 1;
      }
    }
    return { groups, hiddenCount };
  }, [availableAdapterTypeSet, connections]);
  const savedProtocol = useRef<RelayProtocol | null>(null);
  const defaultAdapterType = availableAdapterTypes.includes(adapterType)
    ? adapterType : availableAdapterTypes[0];
  const defaultProtocol: RelayProtocol | null = defaultAdapterType
    ? defaultAdapterType === "codex_local" ? "responses" : "messages"
    : null;
  const availableProtocols = groups.map(group => group.protocol);

  return (
    <div className="flex min-h-(--sz-108px) flex-col gap-4 rounded-xl bg-muted/40 p-4">
      {accounts.isPending ? (
        <p role="status" className="text-sm text-muted-foreground">{uiT("messages.loadingConnections_8aa3f43527")}</p>
      ) : accounts.isError ? (
        <div className="space-y-3">
          <p role="alert" className="text-sm text-destructive">{uiT("messages.yourSavedGatewayConnection_1bc4a55db6")}</p>
          <Button type="button" variant="outline" disabled={disabled} onClick={() => void accounts.refetch()}>{uiT("common.retry")}</Button>
        </div>
      ) : (
        <>
          {availableAdapterTypes.length === 0 ? (
            <p role="status" className="text-sm text-muted-foreground">{uiT("messages.relayAdapterUnavailable", { defaultValue: "Relay requires Claude or Codex to be available on this instance." })}</p>
          ) : groups.every(group => group.connections.length === 0) ? (
            <p className="text-sm text-muted-foreground">{uiT("messages.noSavedRelayConnections", { defaultValue: "No saved relay connections yet. Create one to continue." })}</p>
          ) : null}
          {groups.map(group => (
            <section key={group.protocol} className="space-y-2">
              <h3 className="text-xs font-medium text-muted-foreground">{group.label}</h3>
              {group.connections.length === 0 ? (
                <p className="text-xs text-muted-foreground">{uiT("messages.noSavedRelayConnectionsForProtocol", { defaultValue: "No saved connections for this protocol." })}</p>
              ) : group.connections.map(connection => (
                <button
                  key={connection.id}
                  type="button"
                  aria-pressed={isSelected(selection, connection)}
                  disabled={disabled}
                  className="flex w-full items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-accent/40 aria-pressed:border-foreground/40 aria-pressed:bg-accent"
                  onClick={() => onSelect({
                    companyId, adapterType: group.adapterType, protocol: group.protocol,
                    binding: relayBinding(connection),
                  })}
                >
                  <Network className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                  <span className="min-w-0 flex-1 truncate">{connection.name}</span>
                </button>
              ))}
            </section>
          ))}
          {hiddenCount > 0 ? (
            <p className="text-xs text-muted-foreground">{uiT("messages.unsupportedRelayConnectionsHidden", { defaultValue: "Incompatible relay connections are hidden." })}</p>
          ) : null}
          {selection && availableAdapterTypes.includes(selection.adapterType) ? (
            <div className="space-y-3">
              {lookupFailed ? (
                <>
                  <p role="alert" className="text-sm text-destructive">{uiT("messages.yourSavedGatewayConnection_1bc4a55db6")}</p>
                  <Button type="button" variant="outline" disabled={disabled} onClick={onRetry}>{uiT("messages.retryLoadingConnection_62876228f0")}</Button>
                </>
              ) : connectionRefreshing ? (
                <p role="status" className="text-sm text-muted-foreground">{uiT("messages.loadingYourSavedGateway_525dd58d4a")}</p>
              ) : (
                <p role="status" className="text-sm text-muted-foreground">{uiT("messages.gatewayConnectionSavedChoose_0c0ee7230c")}</p>
              )}
              <Button type="button" variant="ghost" disabled={disabled} onClick={onClear}>
                {uiT("messages.useADifferentApi_8f2653fee9")}
              </Button>
            </div>
          ) : null}
        </>
      )}
      <OnboardingGatewaySetup
        companyId={companyId}
        agentId={agentId}
        environmentId={environmentId}
        adapterType={defaultAdapterType ?? adapterType}
        disabled={disabled || !defaultAdapterType}
        allowedProtocols={availableProtocols}
        onOpen={() => { savedProtocol.current = null; }}
        onCompleteDetails={({ protocol }) => {
          if (protocol === "responses" || protocol === "messages") {
            savedProtocol.current = protocol;
          }
        }}
        onComplete={binding => {
          const protocol = savedProtocol.current ?? defaultProtocol;
          if (!protocol || !availableProtocols.includes(protocol)) return;
          void queryClient.invalidateQueries({ queryKey: ["ai-connections", companyId] });
          onSelect({
            companyId,
            adapterType: protocol === "responses" ? "codex_local" : "claude_local",
            protocol,
            binding,
          });
        }}
      />
    </div>
  );
}
