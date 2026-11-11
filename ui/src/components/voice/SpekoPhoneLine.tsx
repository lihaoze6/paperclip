import { useTranslation as useUiTranslation } from "@/i18n";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { VoicePhoneConfiguration } from "@paperclipai/shared";
import { voicePhoneApi } from "@/api/voicePhone";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
export interface SpekoPhoneLineFormProps { configuration?: VoicePhoneConfiguration; loading?: boolean; saving?: boolean; saved?: boolean; error?: string; onRefresh(): void; onSave(input: {numberId: string; enabled: boolean; guestIntake?: boolean; lowTrustEnvironmentId?: string | null}): void }
export function SpekoPhoneLineForm({configuration, loading, saving, saved, error, onRefresh, onSave}: SpekoPhoneLineFormProps) {
  const { t: uiT } = useUiTranslation();
  const [numberId, setNumberId] = useState(configuration?.number?.id ?? ""), [enabled, setEnabled] = useState(configuration?.number?.enabled ?? false), [guestIntake, setGuestIntake] = useState(configuration?.number?.guestIntake ?? false), [invalid, setInvalid] = useState(false), [environmentId, setEnvironmentId] = useState(configuration?.number?.lowTrustEnvironmentId ?? "");
  useEffect(() => {setNumberId(configuration?.number?.id ?? ""); setEnabled(configuration?.number?.enabled ?? false); setGuestIntake(configuration?.number?.guestIntake ?? false); setEnvironmentId(configuration?.number?.lowTrustEnvironmentId ?? "");}, [configuration]);
  const selected = configuration?.inventory.find(n => n.id === numberId);
  return <section className="max-w-xl space-y-3">
    <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">{uiT("messages.incomingCalls_820afd4a1a")}</h2><Button size="sm" variant="ghost" disabled={loading || saving} onClick={onRefresh}>{uiT("messages.refreshNumbers_37c72caaf1")}</Button></div>
    <p className="text-sm text-muted-foreground">{uiT("messages.letCallersStartA_cf245f7c56")}</p>
    {loading && <p role="status" className="text-sm text-muted-foreground">{uiT("messages.loadingSpekoNumbers_01b34b132d")}</p>}
    {!loading && !configuration?.inventory.length && <p className="text-sm text-muted-foreground">{uiT("messages.noNumbersAreAvailable_4c4bdcf5da")}{" "}<a className="text-primary underline" href="https://platform.speko.ai" target="_blank" rel="noreferrer">{uiT("messages.buyOrImportA_02d57fcf4f")}</a>{uiT("messages.completeVerificationAndAdd_7f218c733c")}</p>}
    <form className="space-y-3" onSubmit={event => {event.preventDefault(); if (!numberId || !selected?.available) {setInvalid(true); return;} setInvalid(false); onSave({numberId, enabled, guestIntake, lowTrustEnvironmentId: environmentId || null});}}>
      <label className="grid min-w-0 gap-2 text-sm font-medium">{uiT("messages.companyPhoneNumber_3e4ef58622")}<select aria-label={uiT("messages.companyPhoneNumber_3e4ef58622")} disabled={loading || saving} className="min-w-0 w-full rounded-md border border-input bg-background p-2 text-sm" value={numberId} onChange={event => {setNumberId(event.target.value); setInvalid(false);}}><option value="">{uiT("messages.selectANumber_1155785215")}</option>{configuration?.inventory.map(n => <option key={n.id} value={n.id} disabled={!n.available}>{n.phoneNumber}{n.label ? ` · ${n.label}` : ""}{!n.available ? (" " + uiT("messages.unavailable_c153ea6d73")) : ""}</option>)}</select></label>
      {selected && !selected.inboundReady && <p className="text-sm text-muted-foreground">{uiT("messages.completeNumberSetupIn_dbc747208b")}{selected.issues.length ? ` ${selected.issues.join(". ")}` : ""}</p>}
      <label className="flex items-center gap-2 text-sm"><Checkbox checked={enabled} disabled={loading || saving} onCheckedChange={value => setEnabled(value === true)} />{uiT("messages.enableIncomingCallsOn_4c6e87244e")}</label>
      <label className="flex items-center gap-2 text-sm"><Checkbox checked={guestIntake} disabled={loading || saving} onCheckedChange={value => setGuestIntake(value === true)} />{uiT("messages.letCallersStartNew_1d3095a7e1")}</label>
      {guestIntake && <p className="text-sm text-muted-foreground">{uiT("messages.eachCallGetsIts_bfdea492e6")}</p>}
      {guestIntake && <label className="grid min-w-0 gap-2 text-sm font-medium">{uiT("messages.executionSandbox_56eefa4edb")}<select aria-label={uiT("messages.executionSandbox_56eefa4edb")} disabled={loading || saving} className="min-w-0 w-full rounded-md border border-input bg-background p-2 text-sm" value={environmentId} onChange={event => setEnvironmentId(event.target.value)}><option value="">{uiT("messages.useThisAgentS_d2be99c5aa")}</option>{configuration?.sandboxEnvironments?.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</select><span className="text-sm font-normal text-muted-foreground">{uiT("messages.onlyNewIncomingTasks_98374f4b6f")}</span></label>}
      {invalid && <p role="alert" className="text-sm text-destructive">{uiT("messages.chooseAnAvailableCompany_84f3837e48")}</p>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex items-center justify-between gap-3"><p role="status" className="text-sm text-muted-foreground">{saved ? uiT("messages.incomingCallSettingSaved_c1e033672e") : ""}</p><Button type="submit" disabled={loading || saving}>{saving ? uiT("common.saving_23e392") : uiT("messages.saveIncomingCallSetting_5a6473bec2")}</Button></div>
    </form>
  </section>;
}
export function SpekoPhoneLine({companyId, endpointId}: {companyId: string; endpointId: string}) {
  const queryClient = useQueryClient(), key = ["speko-phone-line", companyId, endpointId];
  const query = useQuery({queryKey: key, queryFn: () => voicePhoneApi.configuration(companyId, endpointId)});
  const mutation = useMutation({mutationFn: (input: {numberId: string; enabled: boolean; guestIntake?: boolean; lowTrustEnvironmentId?: string | null}) => voicePhoneApi.save(companyId, endpointId, input), onSuccess: data => queryClient.setQueryData(key, data)});
  return <SpekoPhoneLineForm configuration={query.data} loading={query.isLoading} saving={mutation.isPending} saved={mutation.isSuccess} error={(mutation.error ?? query.error)?.message} onRefresh={() => void query.refetch()} onSave={input => mutation.mutate(input)} />;
}
