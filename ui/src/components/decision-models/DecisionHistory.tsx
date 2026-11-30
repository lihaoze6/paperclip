import { useTranslation as useUiTranslation } from "@/i18n";
import { useQuery } from "@tanstack/react-query";
import type { DecisionHistoryEntry } from "@paperclipai/shared";
import { decisionModelsApi } from "@/api/decision-models";
import { Link } from "@/lib/router";
import { formatDateTime, formatTokens, formatDetailedCents } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ANALYTICS_MASK_CLASS } from "@/lib/analytics/privacy";

export function DecisionHistoryTable({ entries, fastResponse = false, fastResponsesEnabled = true }: { entries: (DecisionHistoryEntry & { publicationStatus?: string; connectionName?: string | null })[]; fastResponse?: boolean; fastResponsesEnabled?: boolean }) {
  const { t: uiT } = useUiTranslation();
  if (!entries.length) return <p className="text-sm text-muted-foreground">{fastResponse ? uiT("messages.noFastResponsesIn_ec54a70a38") : uiT("messages.noDecisionRequestsIn_4fba71f536")} <Link to={fastResponse && !fastResponsesEnabled ? "/company/settings/instance/experimental" : "/company/settings/connections"} className="underline underline-offset-4">{fastResponse ? fastResponsesEnabled ? uiT("messages.configureFastResponse_0213c40197") : uiT("messages.enableExperimentalFastResponses_9be2d155f9") : uiT("messages.configureADecisionModel_b30518f215")}</Link>{" "}{uiT("messages.toRunATest_22a4583aa6")}</p>;
  return <div className="space-y-3">
    <p className="text-xs text-muted-foreground">{uiT("messages.recentRequestsInputsAre_34cf722ed8")}</p>
    <div className="overflow-x-auto"><table className="w-full text-sm" aria-label={fastResponse ? uiT("messages.fastResponses_ddef68c517") : uiT("messages.decisionRequests_f78eb626b6")}>
      <thead><tr className="border-b border-border text-muted-foreground">{["When / feature", "Responsible", "Task", ...(fastResponse ? ["Connection"] : []), "Model", "Status", "Duration", "Tokens in / out", "Cost"].map(label => <th key={label} className="px-3 py-2 text-left font-medium">{label}</th>)}</tr></thead>
      <tbody>{entries.map(row => <tr key={row.id} className="border-b border-border last:border-0">
        <td className="px-3 py-3"><div className="whitespace-nowrap">{formatDateTime(row.startedAt)}</div><div className="text-xs text-muted-foreground">{row.feature === "settings.test" ? uiT("messages.setupTest_d3ed475802") : row.feature}</div></td>
        <td className="px-3 py-3">{row.actorType === "system" ? uiT("messages.paperclipServices_6485381e70") : row.userName ?? (row.responsibleUserId === "local-board" ? uiT("common.board") : uiT("messages.formerUser_6f48f04fa4"))}</td>
        <td className="px-3 py-3">{row.issueId ? <Link className="underline underline-offset-4" to={`/issues/${row.issueIdentifier ?? row.issueId}`}>{row.issueIdentifier ?? uiT("common.viewTask")}</Link> : "—"}</td>
        {fastResponse && <td className={`px-3 py-3 ${ANALYTICS_MASK_CLASS}`}>{row.connectionName ?? (row.connectionId ? "Removed connection" : "—")}</td>}
        <td className="px-3 py-3 font-mono text-xs">{row.model}</td>
        <td className="px-3 py-3"><div>{row.status === "succeeded" ? uiT("messages.succeeded_6d9a6f97a5") : row.status === "running" ? uiT("common.running") : row.status === "unknown" ? uiT("messages.unresolved_36afca802c") : row.status === "skipped" ? uiT("messages.skipped_12698ce1ea") : row.status === "pending" ? uiT("common.pending") : uiT("common.failed")}</div>{row.publicationStatus && <div className="text-xs text-muted-foreground">{row.publicationStatus}</div>}{row.errorCode && <div className="text-xs text-muted-foreground">{row.errorCode.replaceAll("_", " ")}</div>}</td>
        <td className="px-3 py-3 font-mono">{row.durationMs === null ? "—" : `${(row.durationMs / 1000).toFixed(1)}s`}</td>
        <td className="whitespace-nowrap px-3 py-3 font-mono">{row.inputTokens === null ? "—" : formatTokens(row.inputTokens)} / {row.outputTokens === null ? "—" : formatTokens(row.outputTokens)}</td>
        <td className="px-3 py-3 font-mono"><div>{row.costCents === null ? uiT("common.unknown") : formatDetailedCents(row.costCents)}</div>{row.costStatus !== "unpriced" && row.costStatus && <span className="text-xs text-muted-foreground">{row.costStatus === "estimated" ? uiT("messages.estimated_b774599a9c") : uiT("messages.reported_34540bb7b0")}</span>}</td>
      </tr>)}</tbody>
    </table></div>
  </div>;
}
export function DecisionHistory({ companyId, from, to }: { companyId: string; from?: string | null; to?: string | null }) {
  const { t: uiT } = useUiTranslation();
  const query = useQuery({ queryKey: ["decision-history", companyId, from, to], queryFn: () => decisionModelsApi.history(companyId, from, to), refetchInterval: q => q.state.data?.some(row => row.status === "running") ? 5000 : false });
  if (query.isPending) return <p className="text-sm text-muted-foreground">{uiT("messages.loadingDecisionRequests_ec462bfbaf")}</p>;
  if (query.error) return <div role="alert" className="space-y-2"><p className="text-sm text-destructive">{uiT("messages.couldNotLoadDecision_4daac4ccaa")}</p><Button variant="outline" onClick={() => void query.refetch()}>{uiT("common.tryAgain")}</Button></div>;
  return <DecisionHistoryTable entries={query.data ?? []} />;
}
