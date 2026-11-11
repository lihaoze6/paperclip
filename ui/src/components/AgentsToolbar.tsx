import { useTranslation as useUiTranslation } from "@/i18n";
import { List, Network, Plus } from "lucide-react";
import { ToolbarSearch } from "./ToolbarSearch";
import { Button } from "./ui/button";

export interface AgentsToolbarProps {
  query: string;
  onQueryChange: (value: string) => void;
  view: "list" | "org";
  onViewChange: (value: "list" | "org") => void;
  hideViewToggle?: boolean;
  onNewAgent: () => void;
}

/** Shared roster search, view controls and actions for the page and stories. */
export function AgentsToolbar({ query, onQueryChange, view, onViewChange, hideViewToggle, onNewAgent }: AgentsToolbarProps) {
  const { t: uiT } = useUiTranslation();
  return <div data-canonical-toolbar="agents" role="toolbar" aria-label={uiT("messages.agentsControls_e13f828b2f")} className="flex flex-wrap items-center gap-3">
    <div className="design-toolbar-controls flex w-full flex-wrap items-center gap-4">
      <ToolbarSearch query={query} onQueryChange={onQueryChange} label={uiT("common.searchAgents")} placeholder={uiT("common.searchAgents_e05cb7")} />
      {!hideViewToggle && <div className="design-view-toggle" role="group" aria-label={uiT("messages.agentView_c26e47e839")}>
          <Button type="button" size="icon-sm" variant={view === "list" ? "secondary" : "ghost"} className="design-toolbar-icon" onClick={() => onViewChange("list")} title={uiT("common.listView")} aria-label={uiT("common.listView")} aria-pressed={view === "list"}><List aria-hidden /></Button>
          <Button type="button" size="icon-sm" variant={view === "org" ? "secondary" : "ghost"} className="design-toolbar-icon" onClick={() => onViewChange("org")} title={uiT("common.orgChartView")} aria-label={uiT("common.orgChartView")} aria-pressed={view === "org"}><Network aria-hidden /></Button>
      </div>}
      <div className="design-toolbar-actions">
        <Button size="sm" variant="outline" data-toolbar-primary onClick={onNewAgent}><Plus aria-hidden />{uiT("common.newAgent_c548aa")}</Button>
      </div>
    </div>
  </div>;
}
