import { useTranslation as useUiTranslation } from "@/i18n";
import { describeError } from "@/api/errors";
import { Bot } from "lucide-react";
import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { museDetectorCleanupAttestationSchema } from "@paperclipai/shared";
import type { MuseConnection, MusePairing, MuseAttestStopInput, MuseDetectorCleanupAttestationInput } from "@paperclipai/shared";
import { agentsApi } from "@/api/agents";
import { useMuseConnection, useMuseConnectionState } from "@/hooks/useMuseConnection";
import { queryKeys } from "@/lib/queryKeys";
import { formatDateTime } from "@/lib/utils";
import { AgentSetupPrompt } from "./AgentSetupPrompt";
import { MuseConnectionChecks } from "./new-agent/ExternalAgentInviteContent";
import { Input } from "./ui/input";
import { Button } from "./ui/button";

export interface MuseConnectionDetailsProps {
  connection: MuseConnection;
  pairing?: MusePairing | null;
  busy?: boolean;
  error?: string;
  offline?: boolean;
  onTest: () => void;
  onRepair: () => void;
  onPause: () => void;
  onDisconnect: () => void;
  onRefresh: () => void;
  onAttest: (input: MuseAttestStopInput) => void;
  onAttestDetectorCleanup?: (input: MuseDetectorCleanupAttestationInput) => void;
}

/** The settings view uses the same connection evidence as the invitation. */
export function MuseConnectionDetails({ connection, pairing, busy, error, offline = false, onTest, onRepair, onPause, onDisconnect, onRefresh, onAttest, onAttestDetectorCleanup }: MuseConnectionDetailsProps) {
  const { t: uiT } = useUiTranslation();
  const b = connection.binding;
  const [attestation, setAttestation] = useState<MuseAttestStopInput | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [detectorSnapshot, setDetectorSnapshot] = useState<Omit<MuseDetectorCleanupAttestationInput, "observation" | "detectorRemoved"> | null>(null);
  const [detectorHookId, setDetectorHookId] = useState("");
  const [observationDigest, setObservationDigest] = useState("");
  const [detectorObservedAt, setDetectorObservedAt] = useState("");
  const detectorObservedAtValid = museDetectorCleanupAttestationSchema.shape.observation.shape.observedAt.safeParse(detectorObservedAt).success;
  const [detectorConfirmed, setDetectorConfirmed] = useState(false);
  const detectorIdentity = JSON.stringify([b?.id, b?.generation, b?.revision, b?.qualification?.id, b?.cleanup.hookScript, b?.cleanup.attestationEligible, offline]);
  useEffect(() => { setDetectorSnapshot(null); setObservationDigest(""); setDetectorObservedAt(""); setDetectorHookId(""); setDetectorConfirmed(false); }, [detectorIdentity]);
  const boundaryIdentity = JSON.stringify(b?.stop.boundary);
  const stopBindingRevision = b?.stop.bindingRevision;
  useEffect(() => { setAttestation(null); setConfirmed(false); }, [boundaryIdentity, stopBindingRevision]);
  const live = !!b && b.status !== "revoked";
  const state = useMuseConnectionState(connection, { offline });
  const testing = state.testing;
  const configure = !offline && connection.enabled && connection.canConfigureConnection && !!connection.publicOrigin;
  const timestamp = (value: string | null) => value ? formatDateTime(value, { includeSeconds: true }) : "Not observed";
  return <div className="space-y-4">
    <p className="text-sm text-muted-foreground">{uiT("messages.museUsesItsOwn_9d1157e9dc")}</p>
    {!connection.enabled && <p className="text-sm text-muted-foreground">{uiT("messages.museIsDisabledIn_1444d66c91")}</p>}
    {!connection.publicOrigin && <p className="text-sm text-muted-foreground">{uiT("messages.anAuthenticatedInstanceWith_203b01ac64")}</p>}
    {b && <>
      <MuseConnectionChecks state={state} />
      <dl className="space-y-2 text-xs">
        {[
          ["Last persisted public receiver contact", timestamp(b.lastReceiverContactAt)],
          ["Authenticated worker activity", timestamp(b.lastWorkerActivityAt)],
          ["Last verified reply", timestamp(b.lastVerifiedReplyAt)],
          ["Credential status", b.credentialState],
          ["Refresh credential expires", timestamp(b.refreshExpiresAt)],
          ["Client version", b.clientVersion ?? "Not reported"],
          ["Live assignments", String(b.liveAssignments)],
          ["Uncertain native operations", String(b.uncertainOperations)],
          ["Pending answers", String(b.pendingInputs)],
          ["Usage and cost", "Unavailable"],
        ].map(([label, value]) => <div key={label} className="flex flex-wrap items-baseline justify-between gap-2"><dt className="text-muted-foreground">{label}</dt><dd className="font-mono">{value}</dd></div>)}
      </dl>
      <p className="text-xs text-muted-foreground">{uiT("messages.receiverContactIsPersisted_3f6fa8f8eb")}{" "}{Math.ceil(b.contactPersistenceLagMs / 1000)}{" "}{uiT("messages.secondsPublicReceiverChecks_8f4bc14852")}</p>
      {b.status === "revoked" && <p role="status" className="text-sm text-muted-foreground">{uiT("messages.disconnectedPaperclipCredentialsAnd_409b79b3ab")}</p>}
      {(b.cleanup.pending || b.status === "revoked") && <div className="space-y-2 text-sm text-muted-foreground">
        {"detectorRemovalRequested" in b.cleanup && b.cleanup.detectorRemovalRequested === true && !b.cleanup.detectorRemoved && <p>{uiT("messages.detectorRemovalRequestedCompletion_3c3e78aeda")}</p>}
        <p>{uiT("messages.detectorRemoval_a23462f487")}{" "}{b.cleanup.detectorEvidence?.source === "operator_runtime_attestation" ? uiT("messages.operatorAttested_58e5d31b78") : b.cleanup.detectorRemoved ? uiT("messages.acknowledged_3ef25c8491") : uiT("messages.notConfirmed_2399158583")}{uiT("messages.workerQuiescence_cb0f0b7431")}{" "}{b.cleanup.workerQuiescenceReported ? uiT("messages.reported_8e752bb981") : uiT("messages.notConfirmed_2399158583")}.</p>
        {b.cleanup.authenticatedAfterRevocation === false && <p>{uiT("messages.afterDisconnectTheReceiver_97089b2ed2")}</p>}
        {b.cleanup.expiresAt && <p className="text-xs">{uiT("messages.cleanupCapabilityExpires_a6269ade96")}{" "}{formatDateTime(b.cleanup.expiresAt)}.</p>}
        {b.cleanup.detectorEvidence && <p>{uiT("messages.recorded_c7175fa7a0")}{" "}{timestamp(b.cleanup.detectorEvidence.recordedAt)}: {b.cleanup.detectorEvidence.source === "operator_runtime_attestation" ? uiT("messages.operatorAttestationFromA_fab20cadd9") : uiT("messages.authenticatedWorkerReport_4c2efeae45")}{uiT("messages.thisIsNotIndependent_5b3d0fcb54")}</p>}
        {b.cleanup.attestationEligible && onAttestDetectorCleanup && !detectorSnapshot && <Button type="button" variant="outline" disabled={busy || offline} onClick={() => {
          if (!b.cleanup.hookScript) return;
          setDetectorSnapshot({ bindingId: b.id, generation: b.generation, expectedRevision: b.revision, qualificationId: b.qualification?.id ?? null, hookScript: b.cleanup.hookScript });
        }}>{uiT("messages.recordDetectorRemovalObservation_6c8fa9b23e")}</Button>}
        <p>{uiT("messages.detectorRemovalWorkerStopping_8efa1d1a0b")}</p>
      </div>}
      {b.stop.status !== "none" && <div className="space-y-3 text-sm">
        <p className="text-muted-foreground">{b.stop.status === "operator_attested" ? uiT("messages.youAttestedThatThis_527bb2606f")
          : b.stop.status === "worker_reported" ? uiT("messages.museReportedThatThis_a5b30dade0")
          : uiT("messages.paperclipFencedThisAssignment_f5f0c7af84")}</p>
        {b.stop.nativeEffectsUnknown && <p role="status" className="text-muted-foreground">{uiT("messages.nativeEffectOutcomesRemain_177a41d81c")}</p>}
        {b.stop.boundary && stopBindingRevision == null && b.stop.status !== "operator_attested" && <p role="status" className="text-muted-foreground">{uiT("messages.stopBindingRevisionIs_9fe4f84e00")}</p>}
        {b.stop.boundary && b.stop.status !== "operator_attested" && !attestation && <Button type="button" variant="outline" disabled={busy || stopBindingRevision == null} onClick={() => {
          if (!b.stop.boundary || stopBindingRevision == null) return;
          setAttestation({ boundary: { ...b.stop.boundary }, expectedRevision: stopBindingRevision, workerStopped: true }); setConfirmed(false);
        }}>{uiT("messages.attestThisWorkerStopped_f313921c78")}</Button>}
      </div>}
    </>}
    {detectorSnapshot && <section aria-label={uiT("messages.recordExactMuseDetector_207538d416")} className="space-y-3 rounded-md border border-border p-3">
      <p className="text-sm font-medium">{uiT("messages.recordAnObservationOf_5d2438f277")}</p>
      <p className="break-all font-mono text-xs">{detectorSnapshot.hookScript}</p>
      <p className="text-sm text-muted-foreground">{uiT("messages.useMuseSSupported_8c8b1bd341")}{" "}<code>{"hooks.list({ include_disabled: true })"}</code>{" "}{uiT("messages.afterRevocationToVerify_8474f86f0e")}</p>
      <label className="block space-y-2 text-sm">{uiT("messages.registeredHookId_465d132437")}<Input aria-label={uiT("messages.registeredMuseHookId_a26aaf2523")} value={detectorHookId} onChange={event => { setDetectorHookId(event.target.value); setDetectorConfirmed(false); }} autoComplete="off" /></label>
      <label className="block space-y-2 text-sm">{uiT("messages.observationSha_226bc7b7d2")}<Input aria-label={uiT("messages.detectorRemovalObservationSha_45f3cbec4b")} value={observationDigest} onChange={event => { setObservationDigest(event.target.value); setDetectorConfirmed(false); }} autoComplete="off" /></label>
      <p className="text-xs text-muted-foreground">{uiT("messages.useTheDigestOf_4b44442658")}</p>
      <label className="block space-y-2 text-sm">{uiT("messages.observedAtUtc_12c92d03e8")}<Input aria-label={uiT("messages.detectorRemovalObservedAt_378ee8b40b")} value={detectorObservedAt} onChange={event => { setDetectorObservedAt(event.target.value); setDetectorConfirmed(false); }} placeholder={uiT("messages.yyyyMmDdthhMm_91fee1e19c")} autoComplete="off" /></label>
      <p className="text-xs text-muted-foreground">{uiT("messages.enterTheActualRuntime_e1551b4c0c")}</p>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={detectorConfirmed} onChange={event => setDetectorConfirmed(event.target.checked)} className="mt-1 accent-primary" /><span>{uiT("messages.iObservedThisExact_196f0a0f61")}</span></label>
      <div className="flex items-center justify-between gap-3"><Button type="button" variant="ghost" onClick={() => setDetectorSnapshot(null)}>{uiT("common.cancel")}</Button><Button type="button" disabled={!detectorConfirmed || !detectorObservedAtValid || !/^[a-z0-9][a-z0-9_-]{0,63}$/.test(detectorHookId) || !/^[a-f0-9]{64}$/.test(observationDigest) || busy || offline} onClick={() => onAttestDetectorCleanup?.({ ...detectorSnapshot, detectorRemoved: true, observation: { method: "hooks.list", includeDisabled: true, hookId: detectorHookId, outcome: "exact_hook_absent", observedAt: detectorObservedAt, sha256: observationDigest } })}>{uiT("messages.confirmDetectorObservation_c3aca3cfc7")}</Button></div>
    </section>}
    {attestation && <section aria-label={uiT("messages.attestThisMuseWorker_bb08a4fc42")} className="space-y-3 rounded-md border border-border p-3">
      <p className="text-sm font-medium">{uiT("messages.confirmTheWorkerFor_90d155a5ba")}</p>
      <dl className="space-y-2 text-xs">
        {Object.entries(attestation.boundary).map(([key, value]) => <div key={key} className="flex flex-wrap items-baseline justify-between gap-2"><dt className="text-muted-foreground">{key}</dt><dd className="break-all font-mono">{value === null ? uiT("common.none") : String(value)}</dd></div>)}
      </dl>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)} className="mt-1 accent-primary" /><span>{uiT("messages.iHaveStoppedThis_2c0f8e9726")}</span></label>
      <div className="flex items-center justify-between gap-3">
        <Button type="button" variant="ghost" onClick={() => setAttestation(null)}>{uiT("common.cancel")}</Button>
        <Button type="button" disabled={!confirmed || busy} onClick={() => onAttest(attestation)}>{uiT("messages.confirmWorkerStopped_42a28c5d16")}</Button>
      </div>
    </section>}
    {pairing && !b?.paired && <div className="space-y-2">
      <AgentSetupPrompt key={pairing.bindingId + pairing.revision} prompt={pairing.setupInstruction} label={uiT("common.copySetupPrompt")} title={uiT("messages.connectYourMuse_3e78038c45")} agent={{ name: "Muse", icon: <Bot className="size-5" /> }} description={uiT("messages.pasteIntoYourCurrent_e70cbf53a1")} />
      <p className="text-xs text-muted-foreground">{uiT("messages.oneUseSetupExpires_5fa80843e0")}{" "}{formatDateTime(pairing.expiresAt)}{uiT("messages.museKeepsTheConnection_2a2f3d6b51")}</p>
    </div>}
    <div className="flex flex-wrap items-center gap-2">
      {live && <Button type="button" variant="outline" disabled={!configure || b.credentialState !== "active" || !b.paired || busy || testing} onClick={onTest}>{testing ? uiT("messages.testingBackgroundReply_0a33c14dae") : uiT("messages.testBackgroundReply_c97eb158dc")}</Button>}
      <Button type="button" variant="outline" disabled={!configure || busy} onClick={onRepair}>{b?.credentialState === "expired" ? uiT("messages.reconnectMuse_766016a6b5") : live ? uiT("messages.repairConnection_483aefecfb") : uiT("messages.connectMuse_2e6b5b5f69")}</Button>
      {connection.agentStatus !== "paused" && connection.agentStatus !== "terminated" && <Button type="button" variant="outline" disabled={busy} onClick={onPause}>{uiT("messages.pauseAgent_51ca75d39c")}</Button>}
      {live && <Button type="button" variant="outline" disabled={busy} onClick={onDisconnect}>{uiT("common.disconnect")}</Button>}
      <Button type="button" variant="ghost" disabled={busy} onClick={onRefresh}>{uiT("common.refresh")}</Button>
      <Button type="button" asChild variant="ghost"><a href="https://muse.ai" target="_blank" rel="noopener noreferrer">{uiT("common.openMuse")}</a></Button>
    </div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </div>;
}

export function MuseRunnerConnection({ companyId, agentId }: { companyId?: string; agentId?: string }) {
  const { t: uiT } = useUiTranslation();
  const cache = useQueryClient();
  const muse = useMuseConnection(companyId, agentId);
  const pause = useMutation({ mutationFn: () => agentsApi.pause(agentId!, companyId), onSuccess: () => {
    void muse.refresh(); void cache.invalidateQueries({ queryKey: queryKeys.agents.detail(agentId!) });
    if (companyId) void cache.invalidateQueries({ queryKey: queryKeys.agents.list(companyId) });
  } });
  if (!agentId) return <p className="text-sm text-muted-foreground">{uiT("messages.saveTheAgentThen_aa919f7181")}</p>;
  const error = muse.state.error ?? muse.pair.error ?? muse.verify.error ?? muse.revoke.error ?? muse.attest.error ?? muse.attestDetector.error ?? pause.error;
  if (muse.identity.failed) return <div className="space-y-3"><p role="alert" className="text-sm text-destructive">{uiT("messages.unableToConfirmYour_6269219328")}</p><Button type="button" variant="outline" onClick={() => { void cache.invalidateQueries({ queryKey: queryKeys.auth.session }); }}>{uiT("common.refresh")}</Button></div>;
  if (!muse.state.data) return <div className="space-y-3"><p role="status" className="text-sm text-muted-foreground">{muse.state.error ? uiT("messages.unableToLoadThe_b4d24c4b73") : uiT("messages.loadingMuseConnection_6330655b06")}</p>{error && <p role="alert" className="text-sm text-destructive">{describeError(error).body}</p>}<Button type="button" variant="outline" onClick={() => { void muse.state.refetch(); }}>{uiT("common.refresh")}</Button></div>;
  return <MuseConnectionDetails key={muse.identity.userId} connection={muse.state.data} pairing={muse.pairing} offline={muse.state.isError}
    busy={muse.pair.isPending || muse.verify.isPending || muse.revoke.isPending || muse.attest.isPending || muse.attestDetector.isPending || pause.isPending}
    error={error ? describeError(error).body : undefined} onTest={() => { if (muse.binding) muse.verify.mutate(muse.binding); }} onRepair={muse.repair}
    onPause={() => pause.mutate()} onDisconnect={() => { if (muse.binding) muse.revoke.mutate(muse.binding); }}
    onRefresh={() => { void muse.state.refetch(); }} onAttest={input => muse.attest.mutate(input)} onAttestDetectorCleanup={input => muse.attestDetector.mutate(input)} />;
}
