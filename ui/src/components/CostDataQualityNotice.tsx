import { localizedDescription, localizedLabel } from "@/i18n/labels";
import { useTranslation as useUiTranslation } from "@/i18n";
import { useId, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Link } from "../lib/router";
import type { CostDataQualityItem, CostDataQualityReason } from "@paperclipai/shared";
import { costsApi } from "../api/costs";
import { formatDateTime } from "../lib/utils";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { AgentAvatar } from "./AgentAvatar";
import { useToastActions } from "../context/ToastContext";

const explanations: Record<CostDataQualityReason, { label: string; labelKey?: string; description: string; descriptionKey?: string }> = {
  unknown_billing: {
    label: "Billing category unknown",
    labelKey: "messages.costQualityUnknownBilling",
    description: "This run did not identify API or subscription billing. Any recorded charges are included in the inference ledger. For future runs, select an AI connection in the agent's configuration so Paperclip can identify its billing.",
    descriptionKey: "messages.costQualityUnknownBillingDescription",
  },
  missing_model: {
    label: "Model not reported",
    labelKey: "messages.costQualityMissingModel",
    description: "Token usage was recorded without a model, so Paperclip cannot estimate its cost. Select an explicit model in the agent's configuration for future runs. Changing settings will not reprice this past run.",
    descriptionKey: "messages.costQualityMissingModelDescription",
  },
  missing_price: {
    label: "Cost unavailable",
    labelKey: "messages.costQualityMissingPrice",
    description: "The provider did not supply a reliable price for this usage. There is no action required for this past entry. New API runs with complete usage and a supported model are estimated automatically.",
    descriptionKey: "messages.costQualityMissingPriceDescription",
  },
  waiting_for_receipt: {
    label: "Receiving usage",
    labelKey: "messages.costQualityReceivingUsage",
    description: "This run has stopped. Paperclip is waiting for its final usage data and will record it automatically. You do not need to rerun the agent.",
    descriptionKey: "messages.costQualityReceivingUsageDescription",
  },
  receipt_unavailable: {
    label: "Final usage unavailable",
    labelKey: "messages.costQualityFinalUsageUnavailable",
    description: "This run stopped without final usage data. Its cost remains unresolved for budget checks. Paperclip will record a late receipt if one arrives; rerunning the agent will not recover this usage.",
    descriptionKey: "messages.costQualityFinalUsageUnavailableDescription",
  },
  retryable: {
    label: "Ready to record",
    labelKey: "messages.costQualityReadyToRecord",
    description: "Saved usage data is ready to be recorded. Paperclip retries automatically, or you can retry now. This records costs only; it does not rerun the agent.",
    descriptionKey: "messages.costQualityReadyToRecordDescription",
  },
};

export function CostDataQualityNotice({ companyId, from, to, reportKey, unpricedCount, pendingCount, unknownBillingCount }: {
  companyId: string; from?: string; to?: string; reportKey: readonly unknown[];
  unpricedCount: number; pendingCount: number; unknownBillingCount: number;
}) {
  const { t: uiT } = useUiTranslation();
  const [open, setOpen] = useState(false);
  const unavailableCount = unpricedCount + pendingCount;
  const hasCostGaps = unavailableCount > 0 || unknownBillingCount > 0;
  const detailsId = useId();
  const client = useQueryClient();
  const { pushToast } = useToastActions();
  const key = [...reportKey, "data-quality"];
  const { data, error, isPending, refetch } = useQuery({
    queryKey: key,
    queryFn: () => costsApi.dataQuality(companyId, from, to),
    enabled: open && hasCostGaps,
    refetchInterval: open && hasCostGaps ? 30_000 : false,
  });
  const retry = useMutation({
    mutationFn: (runId: string) => costsApi.retryAccounting(companyId, runId),
    onSuccess: result => {
      pushToast({
        title: result.accounted ? uiT("messages.costRecordingSucceeded") : uiT("messages.costRecordingNoNewData"),
        body: "The agent was not rerun.", bodyKey: "messages.theAgentWasNot_1cf192c04e",
        tone: result.accounted ? "success" : "info",
      });
      client.invalidateQueries({ queryKey: ["costs", companyId] });
      client.invalidateQueries({ queryKey: key });
      client.invalidateQueries({ queryKey: ["cost-subscriptions", companyId] });
    },
  });
  const label = unavailableCount > 0
    ? uiT("messages.costRunCostsUnavailable", { value0: unavailableCount, value1: unavailableCount === 1 ? uiT("messages.costSingular") : uiT("messages.costPlural") })
    : uiT("messages.costBillingTypesUnknown", { value0: unknownBillingCount, value1: unknownBillingCount === 1 ? uiT("messages.billingTypeSingular") : uiT("messages.billingTypePlural") });

  const groups = new Map<string | null, {
    agent: { id?: string; name: string; appearance?: CostDataQualityItem["agentAppearance"] };
    items: { item: CostDataQualityItem; source: "event" | "run" }[];
  }>();
  for (const [source, items] of [["event", data?.events ?? []], ["run", data?.runs ?? []]] as const) {
    for (const item of items) {
      let group = groups.get(item.agentId);
      if (!group) {
        group = { agent: { id: item.agentId ?? undefined, name: item.agentName ?? (item.agentId ? uiT("messages.costUnknownAgent") : uiT("messages.costPaperclipServices")), appearance: item.agentAppearance }, items: [] };
        groups.set(item.agentId, group);
      }
      group.items.push({ item, source });
    }
  }
  const sortedGroups = [...groups.values()].sort((a, b) =>
    a.agent.name.localeCompare(b.agent.name, "en", { sensitivity: "base", numeric: true })
    || (a.agent.id ?? "").localeCompare(b.agent.id ?? ""));
  for (const group of sortedGroups) group.items.sort((a, b) =>
    Date.parse(b.item.occurredAt) - Date.parse(a.item.occurredAt)
    || `${a.source}:${a.item.id}`.localeCompare(`${b.source}:${b.item.id}`));

  function itemRow(item: CostDataQualityItem, source: "event" | "run") {
    const explanation = explanations[item.reason];
    return <li key={`${source}:${item.id}`} className="space-y-2 border-b border-border py-3 last:border-0">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline" className="font-normal text-muted-foreground">{localizedLabel(explanation)}</Badge>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <time dateTime={item.occurredAt}>{formatDateTime(item.occurredAt)}</time>
          {item.runId && item.agentId && <Link className="text-primary underline underline-offset-4 hover:text-primary/80" to={`/agents/${item.agentId}/runs/${item.runId}`}>{uiT("common.viewRun")}</Link>}
          {item.reason === "retryable" && item.runId && data?.canRetry && <Button type="button" variant="link" size="sm" className="h-auto p-0 text-xs font-normal underline hover:text-primary/80" disabled={retry.isPending}
            onClick={() => { retry.reset(); retry.mutate(item.runId!); }}>{uiT("messages.retryCostRecording_ba3ca96329")}</Button>}
        </div>
      </div>
      <p>{localizedDescription(explanation)}</p>
      {retry.variables === item.runId && retry.isPending && <p role="status">{uiT("messages.recordingSavedCosts_f6dcf9eb8a")}</p>}
      {retry.variables === item.runId && retry.error && <p role="status">{uiT("messages.costRecordingFailedTry_a3e7c2053f")}</p>}
    </li>;
  }

  return <div className="space-y-2 text-sm text-muted-foreground">
    <Button type="button" variant="ghost" size="sm" className="h-auto justify-start gap-1 px-0 py-1 font-normal has-[>svg]:px-0" aria-expanded={open} aria-controls={detailsId} onClick={() => setOpen(value => !value)}>
      {open ? <ChevronDown className="size-3" aria-hidden="true" /> : <ChevronRight className="size-3" aria-hidden="true" />}
      {label}
    </Button>
    {open && <div id={detailsId} className="space-y-2">
      {hasCostGaps && isPending && <p role="status">{uiT("messages.loadingAffectedRuns_3dd744c710")}</p>}
      {hasCostGaps && error && !data && <div className="flex flex-wrap items-center gap-2"><p role="status">{uiT("messages.costDetailsCouldNot_aadf8e2370")}</p><Button variant="outline" size="sm" onClick={() => refetch()}>{uiT("messages.retryLoading_a0f859bc4d")}</Button></div>}
      {hasCostGaps && data && <>
        {error && <p role="status">{uiT("messages.showingTheLastLoaded_115d4a4efa")}</p>}
        {data.events.length === 0 && data.runs.length === 0 && <p role="status">{uiT("messages.noCostGapsRemain_4349449b01")}</p>}
        <ul aria-label={uiT("messages.costDetailsByAgent_3be96e075f")} className="space-y-4">
          {sortedGroups.map(group => <li key={group.agent.id ?? "services"}>
            <h3 className="flex items-center gap-2 font-medium text-foreground">
              <AgentAvatar agent={group.agent} size={20} />
              {group.agent.id ? <Link className="text-primary underline underline-offset-4 hover:text-primary/80" to={`/agents/${group.agent.id}/configuration`}>{group.agent.name}</Link> : group.agent.name}
            </h3>
            <ul aria-label={uiT("messages.costDetails_7df5d0442b", { value0: group.agent.name })}>{group.items.map(({ item, source }) => itemRow(item, source))}</ul>
          </li>)}
        </ul>
        {(data.hasMoreEvents || data.hasMoreRuns) && <p className="text-xs">{uiT("messages.showingTheMostRecent_771282d2a4")}</p>}
      </>}
    </div>}
  </div>;
}
