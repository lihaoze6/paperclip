import { useTranslation as useUiTranslation } from "@/i18n";
import { describeError } from "@/api/errors";
import { useQuery } from "@tanstack/react-query";
import { grokBotApi } from "@/api/grokBot";
import { Link } from "@/lib/router";
/** Reports observed Paperclip activity; this is not a provider availability indicator. */
export function GrokBotWorkSummary({ companyId, agentId }: { companyId: string; agentId: string }) {
  const { t: uiT } = useUiTranslation();
  const state = useQuery({ queryKey: ["grok-binding", companyId, agentId], queryFn: ({ signal }) => grokBotApi.connection(companyId, agentId, signal), refetchInterval: 10000 });
  const data = state.data, binding = data?.binding, routine = binding?.routine;
  return <div className="space-y-2 text-sm">
    {state.error && <p role="alert" className="text-destructive">{uiT("messages.connectionStatusCouldNot_31cfa60e4a")}{" "}{describeError(state.error).body}</p>}
    <p>{data?.recoveryNeeded ? uiT("messages.recoveryNeeded_1ffe056fff") : binding?.assignment?.status === "offered" ? uiT("messages.awaitingAcknowledgement_4f75534ca7") : binding?.assignment ? uiT("messages.workingInGrokBot_9aadca0e4d") : routine?.verified ? uiT("messages.noActivePaperclipWork_f9ccc2091f") : uiT("messages.connectionSetupIncomplete_4c2f41f841")}</p>
    {data?.currentTask && <Link className="underline" to={`/issues/${data.currentTask.id}`}>{data.currentTask.identifier}: {data.currentTask.title}</Link>}
    <p className="text-muted-foreground">{uiT("messages.queuedTasks_764d91a520")}{" "}{data?.queuedTaskCount ?? uiT("common.checking_ec963f")}</p>
    <p className="text-muted-foreground">{uiT("messages.lastContact_3c7f0ecca9")}{" "}{routine?.lastContactAt ? new Date(routine.lastContactAt).toLocaleString() : uiT("messages.notObserved_1d3efcd606")}</p>
    <p className="text-xs text-muted-foreground">{uiT("messages.showsPaperclipReportedActivity_89802309ae")}</p>
  </div>;
}
