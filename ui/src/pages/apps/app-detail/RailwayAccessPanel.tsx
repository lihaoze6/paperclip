import { useTranslation as useUiTranslation } from "@/i18n";
import { useEffect, useId, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ConfigureRailwaySsh, ConnectionGrantsResponse, RailwaySshSetup, ToolConnection } from "@paperclipai/shared";
import { describeError } from "@/api/errors";
import { toolsApi } from "@/api/tools";
import { queryKeys } from "@/lib/queryKeys";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function RailwayAccessPanel({ connection, grants }: { connection: ToolConnection; grants?: ConnectionGrantsResponse }) {
  const { t: uiT } = useUiTranslation();
  const queryClient = useQueryClient();
  const id = useId();
  const setup = connection.config?.railwaySsh as RailwaySshSetup | null | undefined;
  const owned = (grants?.grants ?? []).filter((grant) => grant.kind !== "user" || grant.subjectUserId === grants?.currentUserId);
  const eligible = owned.filter((grant) => grant.status === "active");
  const [selectedGrant, setSelectedGrant] = useState("");
  const [knownHosts, setKnownHosts] = useState(setup?.knownHosts ?? "");
  useEffect(() => { setKnownHosts(setup?.knownHosts ?? ""); }, [setup?.knownHosts]);
  const grantId = setup?.grantId ?? (selectedGrant || eligible[0]?.id);
  const canConfigure = grants?.capabilities.canConfigure && connection.status === "active" && eligible.some((grant) => grant.id === grantId);
  const canRemove = grants?.capabilities.canConfigure && owned.some((grant) => grant.id === setup?.grantId);
  const mutation = useMutation({
    mutationFn: (input: ConfigureRailwaySsh) => toolsApi.configureRailwaySsh(connection.id, input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.tools.connection(connection.id) });
      await queryClient.invalidateQueries({ queryKey: queryKeys.tools.connectionGrants(connection.id) });
    },
  });
  return <section className="space-y-4" aria-labelledby={`${id}-title`}>
    <div className="space-y-2">
      <h2 id={`${id}-title`} className="text-lg font-semibold">{uiT("messages.railwayOperations_b60e1bb15d")}</h2>
      <p className="text-sm text-muted-foreground">
        {typeof connection.config?.railwayApiMessage === "string" ? connection.config?.railwayApiMessage : uiT("messages.refreshActionsAfterConnecting_9155fa8241")}
      </p>
    </div>
    <div className="space-y-2">
      <h3 className="font-medium">{uiT("messages.containerAccess_c77387d45b")}</h3>
      <p className="text-sm text-muted-foreground">{uiT("messages.toAllowPaperclipDirect_288d71ed9c")}{" "}<a className="underline" href="https://docs.railway.com/cli/ssh" target="_blank" rel="noreferrer">{uiT("messages.railwaySshDocumentation_b6144c820c")}</a></p>
    </div>
    {!canConfigure && <p className="text-sm text-muted-foreground">{uiT("messages.theConnectionManagerAnd_cd2c32b454")}</p>}
    {(canConfigure || canRemove) && grantId && <>
      {!setup && eligible.length > 1 && <div className="space-y-2">
        <Label htmlFor={`${id}-grant`}>{uiT("messages.authorization_ca5839e38a")}</Label>
        <select id={`${id}-grant`} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={grantId} onChange={(event) => setSelectedGrant(event.target.value)}>
          {eligible.map((grant) => <option key={grant.id} value={grant.id}>{grant.kind === "organization" ? uiT("messages.sharedAccount_8d29b60d1e") : grant.kind === "user" ? uiT("messages.myAccount_b53181a4d8") : uiT("messages.agentAccount_dd7e3e4ba9")}</option>)}
        </select>
      </div>}
      {!setup && <Button variant="outline" disabled={mutation.isPending} onClick={() => mutation.mutate({ action: "prepare", grantId })}>{uiT("messages.generateSshKeyPair_9ee96d8979")}</Button>}
      {setup && <>
        <div className="space-y-2">
          <Label htmlFor={`${id}-public`}>{uiT("messages.publicKey_4ee252fb73")}</Label>
          <Textarea id={`${id}-public`} readOnly value={setup.publicKey} className="font-mono text-xs" />
          <p className="text-sm text-muted-foreground">{uiT("messages.registerThisPublicKey_f5c16083a2")}{" "}<a className="underline" href="https://docs.railway.com/cli/ssh#manage-ssh-keys" target="_blank" rel="noreferrer">{uiT("messages.railwayKeySetup_c078b6c2bf")}</a></p>
        </div>
        <div className="space-y-2">
          <Label htmlFor={`${id}-host`}>{uiT("messages.verifiedRailwayHostKey_74d7e1c061")}</Label>
          <Textarea id={`${id}-host`} value={knownHosts} onChange={(event) => setKnownHosts(event.target.value)} placeholder={uiT("messages.sshRailwayComSsh_38c969c4ae")} className="font-mono text-xs" />
          <p className="text-sm text-muted-foreground">{uiT("messages.pasteTheSshRailway_f6c5671367")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button disabled={!canConfigure || mutation.isPending || !knownHosts.trim()} onClick={() => mutation.mutate({ action: "enable", grantId, knownHosts })}>{setup.enabled ? uiT("messages.updateTrustedHostKey_b299b53ade") : uiT("messages.enableContainerAccess_7e7d11eaaf")}</Button>
          <Button variant="outline" disabled={mutation.isPending} onClick={() => mutation.mutate({ action: "remove", grantId })}>{uiT("messages.removeContainerKey_c21f62dee1")}</Button>
        </div>
        <p className="text-sm text-muted-foreground">{setup.enabled ? uiT("messages.containerAccessIsEnabled_780066ab54") : uiT("messages.registerThePublicKey_be1388e896")}{" "}{uiT("messages.removingTheKeyStops_f2e513ffbc")}</p>
      </>}
    </>}
    {mutation.error ? <p role="alert" className="text-sm text-destructive">{describeError(mutation.error).body}</p> : null}
  </section>;
}
