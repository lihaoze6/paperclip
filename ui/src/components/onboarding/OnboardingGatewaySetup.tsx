import { useTranslation as useUiTranslation } from "@/i18n";
import { useState } from "react";
import type { AiConnectionBinding, AiProviderRouting } from "@paperclipai/shared";
import { AiProviderSetup } from "../ai-connections/AiProviderSetup";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";

export function OnboardingGatewaySetup({
  companyId,
  agentId,
  environmentId,
  adapterType,
  disabled,
  className,
  allowedProtocols,
  onOpen,
  onComplete,
  onCompleteDetails,
}: {
  companyId: string;
  agentId?: string;
  environmentId?: string;
  adapterType: "codex_local" | "claude_local";
  disabled?: boolean;
  className?: string;
  allowedProtocols?: readonly AiProviderRouting["protocol"][];
  onOpen?: () => void;
  onComplete: (binding: Exclude<AiConnectionBinding, { mode: "responsible_user" }>) => void;
  onCompleteDetails?: (details: { protocol: AiProviderRouting["protocol"] }) => void;
}) {
  const { t: uiT } = useUiTranslation();
  const [open, setOpen] = useState(false);
  return <>
    <Button type="button" variant="ghost" className={className} disabled={disabled} onClick={() => setOpen(true)}>{uiT("messages.useACustomGateway_528fdd8e5d")}</Button>
    <Dialog open={open} onOpenChange={next => { if (next) onOpen?.(); setOpen(next); }}>
      <DialogContent className="max-h-(--sz-85vh) overflow-y-auto sm:max-w-2xl" onKeyDown={event => event.stopPropagation()}>
        <DialogHeader>
          <DialogTitle>{uiT("messages.customGatewayConnection_f15646cce9")}</DialogTitle>
          <DialogDescription>{uiT("messages.saveTheConnectionThen_2db17a9901")}</DialogDescription>
        </DialogHeader>
        <AiProviderSetup companyId={companyId} agentId={agentId} environmentId={environmentId}
          initialProvider="gateway" initialProtocol={adapterType === "codex_local" ? "responses" : "messages"}
          submitLabel="Save connection" allowedProtocols={allowedProtocols}
          onCompleteDetails={onCompleteDetails} onCancel={() => setOpen(false)}
          onComplete={binding => { setOpen(false); onComplete(binding); }} />
      </DialogContent>
    </Dialog>
  </>;
}
