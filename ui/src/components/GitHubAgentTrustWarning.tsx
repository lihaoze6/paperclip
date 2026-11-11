import { useTranslation as useUiTranslation } from "@/i18n";
import { AlertTriangle, ExternalLink } from "lucide-react";
import type { AgentPermissions } from "@paperclipai/shared";
import { getTrustPreset } from "@/lib/trust-policy-ui";
import { Button } from "@/components/ui/button";

export const LOW_TRUST_AGENT_GUIDE =
  "https://docs.paperclip.ing/administration/trust-and-low-trust-review/";

export function GitHubAgentTrustWarning({
  agent,
  onChangeToLowTrust,
  disabled,
}: {
  agent:
    { name: string; permissions: Partial<AgentPermissions> } | null | undefined;
  onChangeToLowTrust?: () => void;
  disabled?: boolean;
}) {
  const { t: uiT } = useUiTranslation();
  if (!agent || getTrustPreset(agent.permissions) === "low_trust_review")
    return null;
  return (
    <div
      role="alert"
      className="space-y-2 rounded-lg border border-(--status-task-todo)/30 bg-(--status-task-todo)/10 p-4 text-sm"
    >
      <p className="flex items-center gap-2 font-medium">
        <AlertTriangle className="size-4 shrink-0" />
        {agent.name}{" "}{uiT("messages.isNotConfiguredFor_50c5fb1071")}</p>
      <p>{uiT("messages.githubCommentsAndPull_e21696adbf")}</p>
      <p className="text-xs text-muted-foreground">{uiT("messages.continuingKeepsThisAgent_6384641639")}</p>
      {onChangeToLowTrust && (
        <Button variant="outline" className="h-auto whitespace-normal" disabled={disabled} onClick={onChangeToLowTrust}>{uiT("messages.change_c0bf75bd78")}{" "}{agent.name}{" "}{uiT("messages.toALowTrust_c9dcc81b27")}</Button>
      )}
      <a
        className="inline-flex items-center gap-1 underline underline-offset-4"
        href={LOW_TRUST_AGENT_GUIDE}
        target="_blank"
        rel="noreferrer"
      >{uiT("messages.learnAboutLowTrust_3c6aaa9894")}<ExternalLink className="size-3.5" />
      </a>
    </div>
  );
}
