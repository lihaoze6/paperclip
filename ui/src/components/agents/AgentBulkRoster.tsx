import { useLocalizedTextState } from "@/i18n/useLocalizedTextState";
import { useTranslation as useUiTranslation } from "@/i18n";
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode, type SetStateAction } from "react";
import { createPortal } from "react-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Filter, Pencil, X } from "lucide-react";
import type { Agent } from "@paperclipai/shared";
import { agentsApi } from "@/api/agents";
import { describeError } from "@/api/errors";
import { bindAccount } from "@/lib/account-scope";
import { aiConnectionsApi } from "@/api/ai-connections";
import { getAdapterLabel } from "@/adapters/adapter-display-registry";
import { agentConnection, agentDefaultModel, bulkAgentDisabledReason, bulkAgentHarness, bulkConnectionName } from "@/lib/bulk-agent-settings";
import { pendingAgentSetupDisplayAdapter } from "@/lib/agent-setup-choice";
import { AgentStatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const AgentBulkSettingsSheet = lazy(() => import("./AgentBulkSettingsSheet").then(m => ({ default: m.AgentBulkSettingsSheet })));

/** Shared by both roster layouts. Mount with a company key to isolate selection. */
export function AgentBulkRoster({ companyId, agents, visibleAgents, renderAgent, renderChat, renderStatus }: {
  companyId: string; agents: Agent[]; visibleAgents: Agent[]; renderAgent: (agent: Agent) => ReactNode;
  renderChat?: (agent: Agent) => ReactNode;
  renderStatus?: (agent: Agent) => ReactNode;
}) {
  const { t: uiT } = useUiTranslation();
  const client = useQueryClient();
  const openingRef = useRef(false);
  const [opening, setOpening] = useState(false);
  const [openError, setOpenError, renderOpenErrorText] = useLocalizedTextState<string>("");
  const [selected, setSelected] = useState<string[]>([]);
  const selectionRevision = useRef(0);
  const changeSelection = (next: SetStateAction<string[]>) => {
    selectionRevision.current += 1;
    setSelected(next);
  };
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState<Agent[] | null>(null);
  const [notice, setNotice] = useState("");
  const accounts = useQuery({ queryKey: ["ai-connections", companyId], queryFn: () => aiConnectionsApi.list(companyId) });
  const visible = visibleAgents.filter(a => filter === "all" || bulkAgentHarness(a) === filter);
  const selectable = visible.filter(a => !bulkAgentDisabledReason(a));
  const selectedAgents = useMemo(() => agents.filter(a => selected.includes(a.id) && !bulkAgentDisabledReason(a)), [agents, selected]);
  const [lastSelection, setLastSelection] = useState<Agent[]>([]);
  useEffect(() => { if (selectedAgents.length) setLastSelection(selectedAgents); }, [selectedAgents]);
  // Retain the card contents while it drops out, so its width does not collapse mid-animation.
  const actionAgents = selectedAgents.length ? selectedAgents : lastSelection;
  const harnesses = [...new Set(agents.map(bulkAgentHarness))].sort((a, b) => getAdapterLabel(a).localeCompare(getAdapterLabel(b)));
  const groups = [...new Set(actionAgents.map(bulkAgentHarness))];
  const all = selectable.length > 0 && selectable.every(a => selected.includes(a.id));
  const some = selectable.some(a => selected.includes(a.id));
  const hidden = actionAgents.filter(a => !visible.includes(a)).length;
  const toggleAll = () => changeSelection(all ? selected.filter(id => !selectable.some(a => a.id === id)) : [...new Set([...selected, ...selectable.map(a => a.id)])]);

  async function openEditor(harness: string) {
    if (openingRef.current) return;
    openingRef.current = true; setOpening(true); setOpenError("");
    const account = bindAccount(client);
    const revision = selectionRevision.current;
    try {
      await account.whenAccountReady();
      if (!account.isCurrentAccount() || revision !== selectionRevision.current) return;
      const complete = await Promise.all(selectedAgents.filter(a => bulkAgentHarness(a) === harness)
        .map(a => agentsApi.get(a.id, companyId, { cache: "no-store", fresh: true })));
      if (!account.isCurrentAccount() || revision !== selectionRevision.current) return;
      // The display cache excludes private runtime fields. Only complete,
      // freshly authorized agents can become the editor's optimistic base.
      if (complete.some(a => a.companyId !== companyId || bulkAgentHarness(a) !== harness || bulkAgentDisabledReason(a))) {
        setOpenError.fromSource({ value: "The selected agents changed. Refresh the roster and select them again.", key: "messages.theSelectedAgentsChanged_d16a96596f" });
        return;
      }
      setEditing(complete);
    } catch (error) {
      if (account.isCurrentScope() && revision === selectionRevision.current) setOpenError(describeError(error).body);
    } finally { openingRef.current = false; setOpening(false); }
  }

  return <div className="space-y-4">
    <div data-canonical-toolbar="agent-filters" role="toolbar" aria-label={uiT("messages.agentFilters_c2c5a93941")} className="flex flex-wrap items-center justify-between gap-3">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={uiT("common.filterAgents")} title={filter === "all" ? uiT("common.filter") : uiT("messages.filter_920fd16f19", { value0: getAdapterLabel(filter) })}
            className={cn("relative h-8 w-8 shrink-0", filter !== "all" && "text-blue-600 dark:text-blue-400")}>
            <Filter className="h-3.5 w-3.5" aria-hidden />
            {filter !== "all" && <span aria-hidden className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-blue-600 text-(length:--text-nano) font-bold text-white">1</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent aria-label={uiT("messages.agentFilters_c2c5a93941")} align="start" className="w-64 space-y-3 p-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{uiT("common.filters")}</span>
            {filter !== "all" && <button type="button" className="text-xs text-muted-foreground hover:text-foreground" onClick={() => setFilter("all")}>{uiT("common.clear")}</button>}
          </div>
          <div role="group" aria-label={uiT("common.harness")} className="space-y-1">
            <div className="px-2 text-xs font-medium text-muted-foreground">{uiT("common.harness")}</div>
            {["all", ...harnesses].map(h => <button key={h} type="button" aria-pressed={filter === h} onClick={() => setFilter(h)}
              className={cn("flex w-full items-center justify-between rounded-sm px-2 py-1 text-left text-sm", filter === h ? "bg-accent/50 text-foreground" : "text-muted-foreground hover:bg-accent/50 hover:text-foreground")}>
              {h === "all" ? uiT("messages.allHarnesses_6f5450ea7c") : getAdapterLabel(h)}{filter === h && <Check className="size-3.5" aria-hidden />}
            </button>)}
          </div>
        </PopoverContent>
      </Popover>
      <span className="text-xs text-muted-foreground">{visible.length} {visible.length === 1 ? uiT("messages.agent_d4f0bc5a29") : uiT("messages.agents_8c70b25cbb")}</span>
    </div>
    {createPortal(<div role="region" aria-label={uiT("messages.bulkActions_19f0dd9ac4")} aria-hidden={selectedAgents.length === 0} inert={selectedAgents.length === 0}
      data-state={selectedAgents.length > 0 ? "open" : "closed"} className="agent-selection-bar flex flex-wrap items-center gap-3 rounded-lg border bg-background p-3">
      <span className="text-sm font-medium">{actionAgents.length}{" "}{uiT("messages.selected_d7cbbb688b")}</span>
      {hidden > 0 && <span className="text-xs text-muted-foreground">{hidden}{" "}{uiT("messages.hiddenByFilters_8a2280b2cb")}</span>}
      {groups.length > 1 && <span className="text-xs text-muted-foreground">{uiT("messages.chooseAHarnessTo_ae54863f70")}</span>}
      <div className="flex flex-1 flex-wrap items-center justify-end gap-2">{groups.map(h => <Button key={h} size="sm" variant="outline" disabled={opening} onClick={() => void openEditor(h)}>
        <Pencil className="size-3.5" aria-hidden />{groups.length === 1 ? uiT("messages.editConnectionModel_57c1cec566") : uiT("messages.edit_a65322082a", { value0: actionAgents.filter(a => bulkAgentHarness(a) === h).length, value1: getAdapterLabel(h) })}
      </Button>)}<Button size="icon-sm" variant="ghost" aria-label={uiT("common.clearSelection")} onClick={() => changeSelection([])}><X className="size-4" /></Button></div>
    </div>, document.body)}
    {opening && <p role="status" className="text-sm text-muted-foreground">{uiT("messages.loadingCurrentAgentSettings_04d4f29579")}</p>}
    {openError && <p role="alert" className="text-sm text-destructive">{renderOpenErrorText(openError)}</p>}
    {notice && <p role="status" className="flex items-center gap-2 text-sm"><Check className="size-4" aria-hidden />{notice}</p>}
    {accounts.error && <p className="text-xs text-destructive">{uiT("messages.connectionNamesCouldnT_26f6fa18da")}{" "}<Button variant="link" size="sm" onClick={() => void accounts.refetch()}>{uiT("common.retry")}</Button></p>}
    <div className="overflow-x-auto"><table aria-label={uiT("messages.agentRoster_77a757014e")} className="agent-roster w-full text-left text-sm">
      <thead className="text-xs text-muted-foreground [&_th]:px-3 [&_th]:py-3 [&_th]:font-normal"><tr>
        <th className="w-10"><Checkbox aria-label={uiT("messages.selectAllVisibleEditable_9a0a5fdde4")} checked={all ? true : some ? "indeterminate" : false} disabled={!selectable.length} onCheckedChange={toggleAll} /></th>
        <th scope="col">{uiT("common.agent")}</th>{renderChat && <th scope="col"><span className="sr-only">{uiT("messages.chat_460b3a7da0")}</span></th>}<th scope="col">{uiT("common.status")}</th><th scope="col">{uiT("common.harness")}</th><th scope="col">{uiT("common.connection")}</th><th scope="col">{uiT("common.defaultModel")}</th>
      </tr></thead>
      <tbody>{visible.map(agent => {
        const pendingSetup = pendingAgentSetupDisplayAdapter(agent);
        return <tr key={agent.id} data-state={selected.includes(agent.id) ? "selected" : undefined} className="group/agent-row border-t border-border data-[state=selected]:bg-accent/30 hover:bg-accent/50 focus-within:bg-accent/50 [&_td]:px-3 [&_td]:align-middle">
        <td title={bulkAgentDisabledReason(agent)}><Checkbox aria-label={uiT("messages.select_33de0e8b35", { value0: agent.name })} checked={selectedAgents.some(a => a.id === agent.id)} disabled={!!bulkAgentDisabledReason(agent)} onCheckedChange={value => changeSelection(value ? [...new Set([...selected, agent.id])] : selected.filter(id => id !== agent.id))} /></td>
        <td className="min-w-64 p-0">{renderAgent(agent)}</td>
        {renderChat && <td>{renderChat(agent)}</td>}
        <td>{renderStatus ? renderStatus(agent) : <AgentStatusBadge status={agent.status} />}</td>
        <td className="whitespace-nowrap text-xs">{getAdapterLabel(pendingSetup ?? bulkAgentHarness(agent))}</td>
        <td className="text-xs">{pendingSetup ? uiT("messages.notConfigured_dd1841d295") : ["http", "process"].includes(agent.adapterType) ? uiT("messages.managedExternally_22684bdf15") : bulkConnectionName(agentConnection(agent), accounts.data)}</td>
        <td className="font-mono text-xs">{pendingSetup ? uiT("messages.notAvailableYet_787406ddea") : agentDefaultModel(agent) ?? uiT("messages.harnessDefault_7760912abe")}</td>
      </tr>;
      })}</tbody>
    </table></div>
    {!visible.length && <p className="py-8 text-center text-sm text-muted-foreground">{uiT("messages.noAgentsMatchThese_d077c9ec6c")}</p>}
    {editing && <Suspense fallback={<p role="status" className="text-sm text-muted-foreground">{uiT("messages.loadingEditor_fafb50ef95")}</p>}><AgentBulkSettingsSheet companyId={companyId} agents={editing} totalSelected={selectedAgents.length} onClose={(updatedIds, complete) => {
      setEditing(null);
      if (updatedIds.length) {
        changeSelection(ids => ids.filter(id => !(complete ? editing.map(a => a.id) : updatedIds).includes(id)));
        setNotice(`Updated ${updatedIds.length} ${getAdapterLabel(bulkAgentHarness(editing[0]))} ${updatedIds.length === 1 ? "agent" : "agents"}.`);
      }
    }} /></Suspense>}
  </div>;
}
