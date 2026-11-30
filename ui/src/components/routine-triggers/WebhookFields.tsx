import { useTranslation as useUiTranslation } from "@/i18n";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyTextToClipboard } from "@/lib/clipboard";
import { AgentSetupPrompt } from "@/components/AgentSetupPrompt";
import { ANALYTICS_NO_CAPTURE_CLASS } from "@/lib/analytics/privacy";

export function CopyField({
  label,
  value,
  help,
}: {
  label: string;
  value: string;
  help?: string;
}) {
  const { t: uiT } = useUiTranslation();
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      <div className="flex min-w-0 items-center gap-2 rounded-md border border-border bg-background px-3 py-2">
        <code title={value} className={`min-w-0 flex-1 truncate text-xs ${ANALYTICS_NO_CAPTURE_CLASS}`}>
          {value}
        </code>
        <Button
          variant="ghost"
          size="sm"
          aria-label={uiT("messages.copy_a9a564b7e7", { value0: label })}
          onClick={async () => {
            try {
              await copyTextToClipboard(value);
              setCopied(true);
              setError(false);
            } catch {
              setError(true);
            }
          }}
        >
          {copied ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          {copied ? uiT("common.copied") : uiT("common.copy")}
        </Button>
      </div>
      {help && <p className="text-xs text-muted-foreground">{help}</p>}
      {error && (
        <div className="space-y-2">
          <p role="alert" className="text-xs text-destructive">{uiT("messages.copyFailedSelectAnd_7a8581437b")}</p>
          <textarea
            readOnly
            aria-label={uiT("messages.text_f7baaf181f", { value0: label })}
            value={value}
            rows={5}
            className="w-full rounded-md border border-input bg-background p-3 font-mono text-xs"
          />
        </div>
      )}
    </div>
  );
}

export function AgentInstructions({ value }: { value: string }) {
  const { t: uiT } = useUiTranslation();
  return (
    <section
      aria-label={uiT("common.agentInstructions")}
      className="space-y-3 rounded-md bg-muted/40 p-4"
    >
      <div className="space-y-1">
        <h2 className="text-sm font-medium">{uiT("common.agentInstructions")}</h2>
        <p className="text-sm text-muted-foreground">{uiT("messages.giveYourAgentEverything_ea90b46a82")}</p>
      </div>
      <AgentSetupPrompt
        prompt={value}
        label={uiT("messages.copyForYourAgent_64d2d48d46")}
        title={uiT("messages.webhookSetup_25f5e2b7a3")}
        description={uiT("messages.pasteThisIntoYour_9c0e1f1b08")}
      />
    </section>
  );
}
