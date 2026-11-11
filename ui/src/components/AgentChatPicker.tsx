import { useLocalizedTextState } from "@/i18n/useLocalizedTextState";
import { useTranslation as useUiTranslation } from "@/i18n";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Agent } from "@paperclipai/shared";
import { AgentAvatar } from "@/components/AgentAvatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from "@/components/ui/command";

export interface AgentChatPickerProps {
  agents: Agent[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (agent: Agent, signal?: AbortSignal) => void | Promise<void>;
  loading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
  existingChatAgentIds?: readonly string[];
  unreadMessageCounts?: ReadonlyMap<string, number>;
  renderAgentIcon?: (agent: Agent) => ReactNode;
  trigger?: ReactNode;
}

export function AgentChatPicker({ open, onOpenChange, trigger, ...props }: AgentChatPickerProps) {
  const { t: uiT } = useUiTranslation();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent aria-describedby={undefined} className="gap-0 overflow-hidden p-0 sm:max-w-md">
        <div className="px-4 pt-4 pb-3">
          <DialogTitle>{uiT("common.chatWithAnAgent")}</DialogTitle>
          {props.existingChatAgentIds && <p className="mt-2 text-sm text-muted-foreground">{uiT("messages.oneConversationPerAgent_2daf9fb3f1")}</p>}
        </div>
        {/* The dialog unmounts its content on close, so each search starts empty. */}
        <AgentChatPickerResults key={String(open)} {...props} onComplete={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function AgentChatPickerResults({ agents, onSelect, onComplete, loading, error, onRetry, existingChatAgentIds, unreadMessageCounts, renderAgentIcon }: Omit<AgentChatPickerProps, "open" | "onOpenChange"> & { onComplete: () => void }) {
  const { t: uiT } = useUiTranslation();
  const existingIds = useMemo(() => new Set(existingChatAgentIds), [existingChatAgentIds]);
  const mounted = useRef(false);
  const selection = useRef<AbortController | null>(null);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; selection.current?.abort(); };
  }, []);
  const [search, setSearch] = useState("");
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [selectionError, setSelectionError, renderSelectionErrorText] = useLocalizedTextState<string | null>(null);
  async function selectAgent(agent: Agent) {
    if (openingId) return;
    setOpeningId(agent.id);
    setSelectionError(null);
    const request = new AbortController();
    selection.current = request;
    try {
      await onSelect(agent, request.signal);
      if (mounted.current) onComplete();
    } catch (error) {
      setSelectionError.fromSource((error instanceof Error ? { value: error.message } : { value: "Couldn’t open chat. Try again.", key: "messages.couldnTOpenChat_b3d6fb0472" }));
    } finally {
      setOpeningId(null);
    }
  }
  return (
    <Command>
      <CommandInput
        aria-label={uiT("messages.searchAgentsByName_e5d13d38a2")}
        placeholder={uiT("messages.searchByNameOr_ada757655c")}
        value={search}
        onValueChange={setSearch}
      />
      {selectionError && <p role="alert" className="px-4 py-3 text-sm text-destructive">{renderSelectionErrorText(selectionError)}</p>}
      {openingId && <p role="status" className="sr-only">{uiT("messages.openingConversation_12a7ad1d37")}</p>}
      {error ? (
        <div role="alert" className="flex flex-col items-start gap-2 p-4 text-sm">
          <p>{uiT("messages.couldnTLoadAgents_3ca8c85122")}</p>
          {onRetry && <Button variant="outline" size="sm" onClick={onRetry}>{uiT("common.retry")}</Button>}
        </div>
      ) : loading ? (
        <p role="status" className="p-4 text-sm text-muted-foreground">{uiT("common.loadingAgents")}</p>
      ) : (
        <CommandList>
          <CommandEmpty>
            <div className="flex flex-col items-center gap-2 px-4">
              <span>{agents.length ? uiT("messages.noAgentsMatch_b468e7b25c", { value0: search }) : uiT("messages.noAgentsYet_8a33b2e7d8")}</span>
              {agents.length ? <>
                <span className="text-xs text-muted-foreground">{uiT("messages.tryAnotherNameOr_ec1f4d9dde")}</span>
                <Button variant="ghost" size="sm" onClick={() => setSearch("")}>{uiT("common.clearSearch")}</Button>
              </> : <span className="text-xs text-muted-foreground">{uiT("messages.createAnAgentFrom_8f52c09515")}</span>}
            </div>
          </CommandEmpty>
          <CommandGroup>
            {agents.map((agent) => {
              const unreadCount = unreadMessageCounts?.get(agent.id) ?? 0;
              return (
                <CommandItem
                  key={agent.id}
                  value={agent.id}
                  keywords={[agent.name, agent.title ?? "", agent.role]}
                  onSelect={() => { void selectAgent(agent); }}
                  disabled={openingId !== null}
                  className="gap-3 px-3 py-3"
                >
                  {renderAgentIcon ? renderAgentIcon(agent) : <AgentAvatar agent={agent} size={32} />}
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate font-medium">{agent.name}</span>
                    <span className="truncate text-xs text-muted-foreground">{agent.title ?? agent.role}</span>
                  </span>
                  {unreadCount > 0 && <Badge variant="ghost" aria-label={uiT("messages.unreadFrom_dd495d888e", { value0: unreadCount, value1: unreadCount === 1 ? "message" : "messages", value2: agent.name })} className="shrink-0 bg-primary font-mono tabular-nums text-primary-foreground">{unreadCount}</Badge>}
                  {existingChatAgentIds && <span className="shrink-0 text-xs text-muted-foreground">{existingIds.has(agent.id) ? uiT("messages.openChat_0600175af8") : uiT("messages.newChat_db18382a24")}</span>}
                  {agent.status === "paused" && <span className="text-xs text-(--status-agent-paused)">{uiT("common.paused")}</span>}
                  {agent.status === "terminated" && <span className="text-xs text-muted-foreground">{uiT("common.terminated")}</span>}
                  {agent.status === "pending_approval" && <span className="text-xs text-muted-foreground">{uiT("messages.awaitingApproval_ae25c9b1d3")}</span>}
                </CommandItem>
              );
            })}
          </CommandGroup>
        </CommandList>
      )}
    </Command>
  );
}
