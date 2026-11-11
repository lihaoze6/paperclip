import { useTranslation as useUiTranslation } from "@/i18n";
import { AlertTriangle } from "lucide-react";
export function EmailSafetyNotice() {
  const { t: uiT } = useUiTranslation();
  return (
    <div
      role="note"
      className="space-y-3 rounded-lg border border-border bg-muted/30 p-4"
    >
      <div className="flex items-start gap-2">
        <AlertTriangle className="size-4 shrink-0 text-(--status-agent-paused)" />
        <div className="space-y-1">
          <p className="text-sm font-medium">{uiT("messages.anyoneCanEmailAn_850d77abd7")}</p>
          <p className="text-sm text-muted-foreground">{uiT("messages.incomingEmailCanCreate_50c1c42c86")}</p>
          <p className="text-xs text-muted-foreground">{uiT("messages.paperclipDoesNotVerify_db40f3b549")}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-4 text-sm">
        <a
          href="https://console.agentmail.to"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-4"
        >{uiT("messages.openAgentmail_1d9d67d1ac")}</a>
        <a
          href="https://docs.agentmail.to/knowledge-base/allowlists-blocklists"
          target="_blank"
          rel="noreferrer"
          className="text-muted-foreground underline underline-offset-4"
        >{uiT("messages.setUpAllowlists_0bf5ad9e26")}</a>
      </div>
    </div>
  );
}
