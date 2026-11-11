import { useTranslation as useUiTranslation } from "@/i18n";
import { Button } from "@/components/ui/button";
import { SetupWizardFooter } from "@/components/SetupWizard";
import { Input } from "@/components/ui/input";

export interface SpekoProviderSetupProps {
  agentName: string;
  onSaveExit?(): void;
  credentials: Record<string, string>;
  onChange(values: Record<string, string>): void;
  onConnect(values: Record<string, string>): void;
  callbackUrl?: string | null;
  pending?: boolean;
  repairing?: boolean;
  /** Presence only; existing callback secrets never reach the browser. */
  signingSecretConfigured?: boolean;
}
export function SpekoProviderSetup({ agentName, onSaveExit, credentials, onChange, onConnect, callbackUrl, pending = false, repairing = false, signingSecretConfigured }: SpekoProviderSetupProps) {
  const { t: uiT } = useUiTranslation();
  const hasSavedSecret = signingSecretConfigured ?? repairing;
  const ready = repairing && hasSavedSecret || Boolean(credentials.apiKey?.trim() && credentials.agentId?.trim());
  const reachable = callbackUrl?.startsWith("https://") === true;
  function connect() {
    if (!ready || !reachable || pending) return;
    const values = Object.fromEntries(Object.entries(credentials).filter(([, value]) => value.trim()));
    if (!hasSavedSecret && !values.signingSecret) {
      const bytes = crypto.getRandomValues(new Uint8Array(32));
      values.signingSecret = `whsec_${btoa(String.fromCharCode(...bytes))}`;
      onChange(values);
    }
    onConnect(values);
  }
  return <div className="space-y-5">
    <div>
      <h1 className="text-xl font-bold">{uiT("common.connect")}{" "}{agentName}{" "}{uiT("messages.toSpeko_509b37f20a")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{uiT("messages.chooseADedicatedSpeko_1c715d4ec6")}{" "}{agentName}{" "}{uiT("messages.keepsItsExistingRuntime_0baec60f09")}</p>
    </div>
    <ol className="list-decimal space-y-2 pl-5 text-sm">
      <li>{uiT("messages.createADedicatedAgent_e58b6dd606")}</li>
      <li>{uiT("messages.copyItsAgentId_ec78385fb3")}</li>
      <li>{uiT("messages.reviewRecordingAndRetention_45661690d6")}</li>
    </ol>
    <Button asChild variant="outline"><a href="https://platform.speko.ai/agents" target="_blank" rel="noreferrer">{uiT("messages.openSpekoAgents_b3e715a9fe")}</a></Button>
    <label className="grid gap-2 text-sm font-medium">{uiT("messages.spekoAgentId_0ffb7f6efc")}<Input autoComplete="off" value={credentials.agentId ?? ""} placeholder={repairing ? uiT("messages.leaveBlankToKeep_e519af8a3d") : uiT("messages.agent_c1aea83c13")} onChange={(event) => onChange({ ...credentials, agentId: event.target.value })} /></label>
    <label className="grid gap-2 text-sm font-medium">{uiT("messages.spekoApiKey_8bc494b037")}<Input type="password" autoComplete="new-password" value={credentials.apiKey ?? ""} placeholder={repairing ? uiT("messages.leaveBlankToKeep_f93af325a4") : uiT("messages.pasteYourSpekoApi_fa8108ba83")} onChange={(event) => onChange({ ...credentials, apiKey: event.target.value })} /></label>
    {!reachable && <p role="alert" className="text-sm text-destructive">{uiT("messages.configureAPublicHttps_94cb95ed1d")}</p>}
    {reachable && <p className="break-all text-xs text-muted-foreground">{uiT("messages.callback_746ba6ebf2")}{" "}{callbackUrl}</p>}
    <p className="text-sm text-muted-foreground">{uiT("messages.credentialsAndAGenerated_b6207824f9")}</p>
    {onSaveExit ? <SetupWizardFooter onSaveExit={onSaveExit} disabled={pending}><Button disabled={!ready || !reachable || pending} onClick={connect}>{pending ? uiT("messages.verifyingSpeko_f72214432a") : repairing ? uiT("messages.reconnectSpeko_74ade6f71c") : uiT("messages.connectSpeko_c6a47fd515")}</Button></SetupWizardFooter> : <div className="flex justify-end"><Button disabled={!ready || !reachable || pending} onClick={connect}>{pending ? uiT("messages.verifyingSpeko_f72214432a") : repairing ? uiT("messages.reconnectSpeko_74ade6f71c") : uiT("messages.connectSpeko_c6a47fd515")}</Button></div>}
  </div>;
}
