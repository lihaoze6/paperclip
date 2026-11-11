import { localizedLabel } from "@/i18n/labels";
import { useTranslation as useUiTranslation } from "@/i18n";
import { useId } from "react";
import { Check, Circle, Loader2 } from "lucide-react";
import { AGENT_ROLES, type CreateGrokInvitation, type DotPairing, type GrokConnection } from "@paperclipai/shared";
import { AdapterMark } from "../AdapterMark";
import { AgentSetupPrompt } from "../AgentSetupPrompt";
import { Button, buttonVariants } from "../ui/button";
import { CopyText } from "../CopyText";
import { Input } from "../ui/input";
import { NativeSelect } from "../ui/select";
import { DialogDescription, DialogTitle } from "../ui/dialog";
import { buildGrokAccessPrompt, buildGrokRoutinePrompt } from "@/lib/grok-bot-setup-prompt";
import { Link } from "@/lib/router";

export type GrokSetupStep = 0 | 1 | 2 | 3;
export interface GrokBotSetupContentProps {
  step: GrokSetupStep; companyName: string; details: CreateGrokInvitation;
  created: boolean; loading?: boolean; busy?: boolean; error?: string;
  managers: Array<{ id: string; name: string }>;
  connection?: GrokConnection; pairing: DotPairing | null; approvalHref?: string;
  webhookUrl: string; webhookKey: string; editingCredentials?: boolean;
  onEditCredentials?: () => void;
  onDetails: (details: CreateGrokInvitation) => void;
  onCredentials: (url: string, key: string) => void;
  onBack: () => void; onExit: () => void; onNext: () => void; onRetry: () => void;
}
const steps = ["Identify Bot", "Connect access", "Enable assignments", "Verify"];
export function GrokBotSetupContent(p: GrokBotSetupContentProps) {
  const { t: uiT } = useUiTranslation();
  const pairingCodeId = useId();
  const binding = p.connection?.binding;
  const routine = binding?.routine;
  const exchange = routine?.lastExchange;
  const delivered = exchange?.status === "accepted" || exchange?.status === "acknowledged";
  const replied = !!routine?.verified && exchange?.status === "acknowledged";
  const ready = replied && p.connection?.agentLifecycleState === "ready" && !!p.connection.canConfigureConnection && !routine?.recoveryNeeded;
  const pending = exchange && ["prepared", "sending", "accepted"].includes(exchange.status) && Date.parse(exchange.expiresAt) > Date.now();
  const nextDisabled = p.busy || p.loading || !!p.approvalHref
    || p.step === 0 && (!p.details.name.trim() || !p.details.botName.trim())
    || p.step === 1 && !binding?.connected
    || p.step === 2 && ((!routine?.configured || p.editingCredentials) && (!p.webhookUrl || !p.webhookKey))
    || p.step === 3 && !ready && (!!pending || !!routine?.recoveryNeeded || !!replied);
  return <>
    <div className="min-h-0 space-y-6 overflow-y-auto px-6 pb-6 pt-8 sm:px-8">
      <div className="space-y-3 pr-5">
        <AdapterMark type="grok_bot" className="size-10" />
        <DialogTitle className="text-xl font-semibold tracking-tight">{ready ? uiT("messages.yourGrokBotIs_a7cf443959") : uiT("messages.connectYourGrokBot_420a47ee9b")}</DialogTitle>
        <DialogDescription className="text-sm leading-relaxed">{ready ? uiT("messages.canReceiveAssignmentsAnd_743d7b1eaf", { value0: p.details.botName, value1: p.companyName }) : uiT("messages.bringAnExistingBot_b152a31d3f", { value0: p.companyName })}</DialogDescription>
      </div>
      <ol aria-label={uiT("messages.grokBotSetup_98bafa5312")} className="grid grid-cols-4 gap-2 text-xs text-muted-foreground">
        {steps.map((label, index) => <li key={label} aria-current={p.step === index ? "step" : undefined} className={p.step === index ? "font-medium text-foreground" : ""}>{index + 1}. {label}</li>)}
      </ol>
      {p.error && <div role="alert" className="space-y-2 text-sm text-destructive"><p>{p.error}</p><Button variant="outline" disabled={p.busy} onClick={p.onRetry}>{uiT("common.tryAgain")}</Button></div>}
      {p.loading ? <p role="status" className="text-sm text-muted-foreground">{uiT("messages.restoringSavedSetup_901169ba1f")}</p> : p.approvalHref ? <p className="text-sm text-muted-foreground">{uiT("messages.anOrganizationAdminNeeds_cef234deef")}</p> : <>
        {p.step === 0 && <div className="space-y-4">
          <label className="block space-y-2 text-sm"><span>{uiT("messages.paperclipName_3e105c6df9")}</span><Input value={p.details.name} disabled={p.created} onChange={e => p.onDetails({ ...p.details, name: e.target.value })} autoComplete="off" maxLength={100} /></label>
          <label className="block space-y-2 text-sm"><span>{uiT("messages.botNameInGrok_7ce17746c3")}</span><Input value={p.details.botName} disabled={p.created} onChange={e => p.onDetails({ ...p.details, botName: e.target.value })} autoComplete="off" maxLength={100} /></label>
          <p className="text-xs text-muted-foreground">{uiT("messages.useTheNameShown_d8bbdb8e7c")}</p>
          <label className="block space-y-2 text-sm"><span>{uiT("common.role")}</span><NativeSelect disabled={p.created} value={p.details.role ?? "general"} onChange={e => p.onDetails({ ...p.details, role: e.target.value as CreateGrokInvitation["role"] })}>{AGENT_ROLES.map(role => <option key={role} value={role}>{role.replaceAll("_", " ")}</option>)}</NativeSelect></label>
          <label className="block space-y-2 text-sm"><span>{uiT("messages.manager_8b2085f74d")}</span><NativeSelect disabled={p.created} value={p.details.reportsTo ?? ""} onChange={e => p.onDetails({ ...p.details, reportsTo: e.target.value || null })}><option value="">{uiT("messages.noManager_6a4ee4d7c3")}</option>{p.managers.map(manager => <option key={manager.id} value={manager.id}>{manager.name}</option>)}</NativeSelect></label>
        </div>}
        {p.step === 1 && <div className="space-y-4 text-sm">
          <p>{uiT("messages.copyTheConnectionInstructions_67097a9e9d")}</p>
          {p.connection?.resourceUrl && <AgentSetupPrompt prompt={buildGrokAccessPrompt(p.connection.resourceUrl, p.details.botName)} label={uiT("messages.copyConnectionInstructions_00ef6dec23")} title={uiT("messages.connectPaperclipAccess_7174a1fcb7")} description={uiT("messages.sendTheseInstructionsTo_16729efad1")} />}
          {!binding?.connected && p.pairing && <div className="space-y-2">
            <label htmlFor={pairingCodeId}>{uiT("messages.oneUsePairingCode_a83bf13de1")}</label>
            <div className="flex items-center gap-2">
              <Input id={pairingCodeId} value={p.pairing.pairingCode} readOnly type="password" autoComplete="off" />
              <CopyText text={p.pairing.pairingCode} ariaLabel="Copy pairing code" className={buttonVariants({ variant: "outline", size: "sm" })}>{uiT("common.copyCode")}</CopyText>
            </div>
            <p className="text-xs text-muted-foreground">{uiT("messages.copyThisCodeInto_998b5b217d")}{" "}{new Date(p.pairing.expiresAt).toLocaleTimeString()}.</p>
          </div>}
          <p role="status" aria-live="polite" className="text-muted-foreground">{binding?.connected ? uiT("messages.agentAccessConnected_3e9cd5705e") : uiT("messages.watchingForAuthorizationThis_f6037a37fd")}</p>
          <p className="text-xs text-muted-foreground">{uiT("messages.grokPluginsAreAccount_fbd02a79bf")}</p>
        </div>}
        {p.step === 2 && <div className="space-y-4 text-sm">
          <p>{uiT("messages.askYourBotTo_815bf70a1f")}</p>
          {binding && <AgentSetupPrompt prompt={buildGrokRoutinePrompt(binding.id, p.details.botName)} label={uiT("messages.copyRoutineInstructions_83cc147b04")} title={uiT("messages.enableAssignments_82c9fc98a8")} description={uiT("messages.sendThisToThe_957148849b")} />}
          <p className="text-xs text-muted-foreground">{uiT("messages.ifClickingTheRoutine_23431c53ee")}</p>
          {routine?.configured && !p.editingCredentials && !p.webhookUrl && !p.webhookKey ? <div className="space-y-2"><p role="status" className="text-muted-foreground">{uiT("messages.routineCredentialsAreStored_2a878489c1")}</p>{p.onEditCredentials && <Button variant="outline" onClick={p.onEditCredentials} disabled={p.busy}>{uiT("messages.replaceRoutineCredentials_beb7434a0d")}</Button>}</div> : <>
            <label className="block space-y-2"><span>{uiT("messages.webhookUrl_84805a7574")}</span><Input value={p.webhookUrl} onChange={e => p.onCredentials(e.target.value, p.webhookKey)} type="password" autoComplete="off" spellCheck={false} /></label>
            <label className="block space-y-2"><span>{uiT("messages.webhookKey_f120a132ca")}</span><Input value={p.webhookKey} onChange={e => p.onCredentials(p.webhookUrl, e.target.value)} type="password" autoComplete="off" spellCheck={false} /></label>
          </>}
          <p className="text-xs text-muted-foreground">{uiT("messages.copyTheseFieldsDirectly_0ff5575ba7")}</p>
        </div>}
        {p.step === 3 && <section aria-label={uiT("messages.grokConnectionChecks_77dc840ca3")} className="space-y-4 text-sm">
          {[{ label: "Assignment delivered", done: delivered }, { label: "Reply received", done: replied }].map(check => <p key={check.label} className="flex items-center gap-3">{check.done ? <Check className="size-4" /> : pending ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" /> : <Circle className="size-4 text-muted-foreground" />}{localizedLabel(check)}<span className="text-muted-foreground">{check.done ? uiT("common.complete") : uiT("common.waiting")}</span></p>)}
          <p role="status" aria-live="polite" className="text-muted-foreground">{routine?.recoveryNeeded ? uiT("messages.recoveryNeededInspectGrok_7aa52a48ba") : ready ? uiT("messages.bothDirectionsVerifiedYour_00785f187a") : replied ? uiT("messages.bothDirectionsVerifiedPaperclip_f104d875e0") : exchange?.status === "rejected" ? uiT("messages.theRoutineRejectedDelivery_9fe5d601be") : delivered ? uiT("messages.theRoutineAcceptedDelivery_0056f69d14") : uiT("messages.sendAHarmlessChallenge_df9324080e")}</p>
          <p className="text-xs text-muted-foreground">{uiT("messages.grokRunsExternallyUsage_0e1850076c")}</p>
        </section>}
      </>}
    </div>
    <div className="flex items-center justify-between gap-3 border-t px-6 py-4 sm:px-8">
      <div className="flex items-center gap-2"><Button variant="ghost" onClick={p.onBack} disabled={p.busy}>{uiT("common.back")}</Button><Button variant="ghost" onClick={p.onExit} disabled={p.busy}>{uiT("common.saveExit")}</Button></div>
      {p.approvalHref ? <Button asChild><Link to={p.approvalHref} onClick={p.onExit}>{uiT("messages.reviewApproval_3e5b6519ea")}</Link></Button> : <Button onClick={p.onNext} disabled={nextDisabled}>{p.busy ? uiT("common.saving_23e392") : ready ? uiT("common.done") : p.step === 3 ? pending ? uiT("messages.waitingForReply_319831ee78") : replied ? uiT("messages.finishingSetup_6e06d26442") : uiT("messages.verifyConnection_7b840072a1") : uiT("common.continue")}</Button>}
    </div>
  </>;
}
