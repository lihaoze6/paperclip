import { useTranslation as useUiTranslation } from "@/i18n";
import { describeError } from "@/api/errors";
import { useEffect, useId, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { DotPairing } from "@paperclipai/shared";
import { grokBotApi } from "@/api/grokBot";
import { buildGrokAccessPrompt, buildGrokRoutinePrompt } from "@/lib/grok-bot-setup-prompt";
import { AgentSetupPrompt } from "./AgentSetupPrompt";
import { CopyText } from "./CopyText";
import { Button, buttonVariants } from "./ui/button";
import { Input } from "./ui/input";
import { queryKeys } from "@/lib/queryKeys";

/** Configuration writes update the authoritative binding, never an unsaved agent form. */
export function GrokBotConnection({ companyId, agentId }: { companyId?: string; agentId?: string }) {
  const { t: uiT } = useUiTranslation();
  const pairingCodeId = useId();
  const cache = useQueryClient();
  const key = ["grok-binding", companyId, agentId];
  const state = useQuery({ queryKey: key, enabled: !!companyId && !!agentId,
    queryFn: ({ signal }) => grokBotApi.connection(companyId!, agentId!, signal), refetchInterval: 5000 });
  const [pairing, setPairing] = useState<DotPairing | null>(null);
  const [replace, setReplace] = useState(false);
  const [botName, setBotName] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [webhookKey, setWebhookKey] = useState("");
  const [inspected, setInspected] = useState(false);
  const verifyRequest = useRef<string | null>(null);
  const binding = state.data?.binding, routine = binding?.routine, exchange = routine?.lastExchange;
  const refresh = async () => {
    await cache.invalidateQueries({ queryKey: key });
    if (companyId && agentId) await cache.invalidateQueries({ queryKey: queryKeys.agents.detail(agentId) });
  };
  const pair = useMutation({ mutationFn: async () => { setPairing(await grokBotApi.pair(companyId!, agentId!, binding?.status === "pairing" ? binding.id : undefined)); }, onSuccess: refresh, gcTime: 0 });
  const configure = useMutation({ mutationFn: async () => {
    await grokBotApi.configure(companyId!, agentId!, { bindingId: binding!.id, expectedRevision: routine?.revision ?? 0, botName, webhookUrl, webhookKey });
    setWebhookUrl(""); setWebhookKey(""); setReplace(false); verifyRequest.current = null;
  }, onSuccess: refresh, gcTime: 0 });
  const verify = useMutation({ mutationFn: async () => {
    if (["rejected", "cancelled"].includes(exchange?.status ?? "")) verifyRequest.current = null;
    verifyRequest.current ??= crypto.randomUUID();
    await grokBotApi.verify(companyId!, agentId!, binding!.id, verifyRequest.current);
  }, onSuccess: refresh, gcTime: 0 });
  const retryDelivery = useMutation({ mutationFn: (correlationId: string) => grokBotApi.retry(companyId!, agentId!, correlationId), onSuccess: refresh });
  const disconnect = useMutation({ mutationFn: () => grokBotApi.disconnect(companyId!, agentId!), onSuccess: async () => { setPairing(null); await refresh(); } });
  const recover = useMutation({ mutationFn: () => grokBotApi.recover(companyId!, agentId!), onSuccess: async () => { setInspected(false); verifyRequest.current = null; await refresh(); } });
  const stop = useMutation({ mutationFn: (runId: string) => grokBotApi.stop(companyId!, agentId!, runId), onSuccess: refresh });
  useEffect(() => { if (routine?.botName) setBotName(routine.botName); }, [routine?.botName]);
  useEffect(() => {
    if (!pairing) return;
    const timer = window.setTimeout(() => setPairing(null), Math.max(0, Date.parse(pairing.expiresAt) - Date.now()));
    return () => window.clearTimeout(timer);
  }, [pairing]);
  if (!agentId) return <p className="text-sm text-muted-foreground">{uiT("messages.saveTheGrokBot_4a220c8a8d")}</p>;
  const busy = pair.isPending || configure.isPending || verify.isPending || disconnect.isPending || recover.isPending || stop.isPending || retryDelivery.isPending;
  const error = state.error ?? pair.error ?? configure.error ?? verify.error ?? disconnect.error ?? recover.error ?? stop.error ?? retryDelivery.error;
  const recovering = state.data?.recoveryNeeded || routine?.recoveryNeeded;
  const pending = exchange && ["prepared", "sending", "accepted"].includes(exchange.status) && Date.parse(exchange.expiresAt) > Date.now();
  return <section aria-label={uiT("messages.grokBotConnection_b67d634771")} className="space-y-4 text-sm">
    <p className="text-muted-foreground">{uiT("messages.runsInGrokBot_af50c467a2")}</p>
    {state.isPending && <p role="status">{uiT("common.loadingConnection")}</p>}
    {error && <p role="alert" className="text-destructive">{describeError(error).body}</p>}
    {state.data && !state.data.enabled && <p className="text-muted-foreground">{uiT("messages.enableGrokBotAssistant_d3cbba47ee")}</p>}
    {binding?.connected ? <>
      <p>{uiT("messages.agentAccessConnected_3e9cd5705e")}{" "}{routine?.verified && !recovering ? uiT("messages.routineRoundTripVerified_cdac146d87") : uiT("messages.assignmentsRequireAVerified_22a639ac35")}</p>
      <dl className="space-y-2 text-muted-foreground"><div><dt>{uiT("messages.bot_41e35ba1a1")}</dt><dd>{routine?.botName ?? uiT("messages.notConfigured_dd1841d295")}</dd></div><div><dt>{uiT("messages.lastVerifiedExchange_65e7837142")}</dt><dd>{routine?.verifiedAt ? new Date(routine.verifiedAt).toLocaleString() : uiT("messages.notYetVerified_5b2f7a61e5")}</dd></div><div><dt>{uiT("messages.lastAuthenticatedContact_c5963a8e4b")}</dt><dd>{routine?.lastContactAt ? new Date(routine.lastContactAt).toLocaleString() : uiT("messages.notYetObserved_ad1d6c3924")}</dd></div></dl>
      {exchange && <p>{uiT("messages.assignmentDelivered_ecbe2ac263")}{" "}{["accepted", "acknowledged"].includes(exchange.status) ? uiT("common.yes") : uiT("messages.unconfirmed_3229d16ca6")}{uiT("messages.replyReceived_1d3d9b62a9")}{" "}{exchange.acknowledgedAt ? uiT("common.yes") : uiT("common.no")}.</p>}
      {exchange?.status === "rejected" && <div className="space-y-2"><p>{uiT("messages.theRoutineRejectedThis_9acceef938")}</p><Button variant="outline" disabled={busy || recovering} onClick={() => retryDelivery.mutate(exchange.id)}>{uiT("messages.retryRejectedDelivery_9118b95a84")}</Button></div>}
      {!routine?.configured || replace ? <div className="space-y-3">
        <label className="block space-y-2"><span>{uiT("messages.botNameInGrok_7ce17746c3")}</span><Input value={botName} onChange={e => setBotName(e.target.value)} maxLength={100} /></label>
        <AgentSetupPrompt prompt={buildGrokRoutinePrompt(binding.id, botName || "your Bot")} label={uiT("messages.copyRoutineInstructions_83cc147b04")} title={uiT("messages.enableAssignments_82c9fc98a8")} description={uiT("messages.askTheBotFor_76f2be719f")} />
        <label className="block space-y-2"><span>{uiT("messages.webhookUrl_84805a7574")}</span><Input type="password" autoComplete="off" value={webhookUrl} onChange={e => setWebhookUrl(e.target.value)} /></label>
        <label className="block space-y-2"><span>{uiT("messages.webhookKey_f120a132ca")}</span><Input type="password" autoComplete="off" value={webhookKey} onChange={e => setWebhookKey(e.target.value)} /></label>
        <Button disabled={busy || recovering || !botName.trim() || !webhookUrl || !webhookKey} onClick={() => configure.mutate()}>{uiT("messages.saveRoutine_2eb6ea92d5")}</Button>
      </div> : <div className="flex flex-wrap gap-2">
        <Button disabled={busy || !!pending || recovering || !!binding.assignment} onClick={() => verify.mutate()}>{uiT("messages.verifyConnection_7b840072a1")}</Button>
        <Button variant="outline" disabled={busy || recovering || !!binding.assignment} onClick={() => setReplace(true)}>{uiT("messages.replaceRoutineCredentials_beb7434a0d")}</Button>
      </div>}
    </> : <>
      <Button disabled={busy || !state.data?.enabled || !state.data.canConfigureConnection} onClick={() => pair.mutate()}>{uiT("messages.reconnectAgentAccess_5fcdc66a67")}</Button>
      {pairing && state.data?.resourceUrl && <>
        <AgentSetupPrompt prompt={buildGrokAccessPrompt(state.data.resourceUrl, botName || "your Bot")} label={uiT("messages.copyConnectionInstructions_00ef6dec23")} title={uiT("messages.reconnectGrokBot_0aeb0d84ce")} description={uiT("messages.completeOauthInThe_85aa5472d5")} />
        <div className="space-y-2">
          <label htmlFor={pairingCodeId}>{uiT("messages.oneUsePairingCode_a83bf13de1")}</label>
          <div className="flex items-center gap-2">
            <Input id={pairingCodeId} type="password" autoComplete="off" readOnly value={pairing.pairingCode} onFocus={e => e.target.select()} />
            <CopyText text={pairing.pairingCode} ariaLabel="Copy pairing code" className={buttonVariants({ variant: "outline", size: "sm" })}>{uiT("common.copyCode")}</CopyText>
          </div>
          <p className="text-xs text-muted-foreground">{uiT("messages.copyThisCodeInto_e3bf85c9bf")}</p>
        </div>
      </>}
    </>}
    {binding?.assignment && <div className="space-y-2"><p>{binding.assignment.status === "offered" ? uiT("messages.awaitingAcknowledgement_4f75534ca7") : uiT("messages.workingInAPaperclip_57eb319708")}</p><Button variant="outline" disabled={busy} onClick={() => stop.mutate(binding.assignment!.runId)}>{uiT("messages.stopPaperclipWork_0f716c77db")}</Button><p className="text-xs text-muted-foreground">{uiT("messages.revokesThisSessionS_862184017d")}</p></div>}
    {recovering && <div className="space-y-3 rounded-md border border-border p-3">
      <p className="font-medium">{uiT("messages.recoveryNeeded_1ffe056fff")}</p><p className="text-muted-foreground">{uiT("messages.paperclipCannotDetermineWhether_1f928a98ea")}</p>
      <label className="flex items-start gap-2"><input type="checkbox" checked={inspected} onChange={e => setInspected(e.target.checked)} /><span>{uiT("messages.iInspectedGrokAnd_61b0130430")}</span></label>
      <Button variant="outline" disabled={busy || !inspected || !!binding?.assignment} onClick={() => recover.mutate()}>{uiT("messages.clearRecoveryHold_8694e04080")}</Button>
      <p className="text-xs text-muted-foreground">{uiT("messages.thisRecordsYourInspection_b9ce877aa8")}</p>
    </div>}
    {binding?.connected && <Button variant="outline" disabled={busy} onClick={() => disconnect.mutate()}>{uiT("messages.disconnectAgentAccess_1962147864")}</Button>}
  </section>;
}
