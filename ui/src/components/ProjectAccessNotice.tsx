import { useTranslation as useUiTranslation } from "@/i18n";
import { describeError } from "@/api/errors";
import { ShieldCheck, ShieldX, ArrowRight } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "../lib/utils";

export interface ProjectAccessNoticeProps {
  agentName?: string;
  projectName?: string;
  ready: boolean;
  canManage: boolean;
  canRetry: boolean;
  onManage: () => void;
  onRetry: () => void;
  error?: Error | null;
  className?: string;
}

export function ProjectAccessNotice({ agentName = "This agent", projectName, ready, canManage, canRetry, onManage, onRetry, error, className }: ProjectAccessNoticeProps) {
  const { t: uiT } = useUiTranslation();
  return <section role={ready ? "status" : "alert"} aria-label={uiT("messages.projectAccess_379e0962ac")} className={cn("space-y-4 rounded-lg border border-border p-4", className)}>
    <div className="flex items-start gap-3">
      {ready ? <ShieldCheck className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden /> : <ShieldX className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />}
      <div className="min-w-0 space-y-2">
        <h3 className="text-sm font-semibold">{ready ? uiT("messages.projectAccessIsReady_f506585536") : uiT("messages.canTAccessThis_079d306138", { value0: agentName })}</h3>
        <p className="text-sm text-muted-foreground">{ready
          ? uiT("messages.theAgentCanNow_72cac524a0")
          : uiT("messages.thisTaskNeedsOutside_a2a92b6676", { value0: projectName ?? "a project" })}</p>
        {!ready && !canManage && <p className="text-sm text-muted-foreground">{uiT("messages.aPersonWithAgent_63e49d38a5")}</p>}
      </div>
    </div>
    <div className="flex flex-wrap gap-2 pl-8">
      {ready ? canRetry && <Button size="sm" onClick={onRetry}>{uiT("messages.retryTask_f53510edcb")}<ArrowRight className="size-4" aria-hidden /></Button>
        : <Button size="sm" variant="outline" onClick={onManage}>{canManage ? uiT("messages.manageProjectAccess_e74b944805") : uiT("messages.viewAgentAccess_8b46dc862a")}<ArrowRight className="size-4" aria-hidden /></Button>}
    </div>
    {error && <p role="alert" className="text-sm text-destructive">{describeError(error).body}</p>}
    {!ready && <details className="pl-8 text-xs text-muted-foreground"><summary className="cursor-pointer">{uiT("common.runDetails")}</summary>
      <dl className="mt-3 grid grid-cols-2 gap-2"><dt>{uiT("messages.stoppedDuring_f60d25c54f")}</dt><dd>{uiT("messages.workspaceSetup_80cbc79c1a")}</dd><dt>{uiT("common.reason")}</dt><dd>{uiT("messages.projectOutsideAllowedScope_45f7104b92")}</dd><dt>{uiT("messages.providerStarted_74320f2d14")}</dt><dd>{uiT("common.no")}</dd></dl>
    </details>}
  </section>;
}
