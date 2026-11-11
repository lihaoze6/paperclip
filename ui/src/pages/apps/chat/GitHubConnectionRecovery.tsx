import { useLocalizedTextState } from "@/i18n/useLocalizedTextState";
import { useTranslation as useUiTranslation } from "@/i18n";
import { useState } from "react";
import { AlertTriangle, CircleHelp, ExternalLink, Loader2 } from "lucide-react";
import type { ChatEndpoint } from "@/api/chatEndpoints";
import { chatEndpointsApi } from "@/api/chatEndpoints";
import { CopyText } from "@/components/CopyText";
import { SetupWizardFooter } from "@/components/SetupWizard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Link } from "@/lib/router";
import { gitHubAppSettingsUrl } from "./GitHubAppIdentity";

export function GitHubConnectionRecoveryNotice({ endpoint }: { endpoint: ChatEndpoint }) {
  const { t: uiT } = useUiTranslation();
  if (!["attention", "revoked"].includes(endpoint.status)) return null;
  return (
    <section aria-label={uiT("messages.githubConnectionNeedsRepair_bf67cc37d8")} className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4">
      <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
      <div className="min-w-0 space-y-3">
        <div className="space-y-1">
          <h2 className="text-base font-semibold">{endpoint.status === "revoked" ? uiT("messages.githubBotIsDisconnected_373356aec1") : uiT("messages.githubConnectionNeedsRepair_bf67cc37d8")}</h2>
          <p className="text-sm">{uiT("messages.reconnectThisBotTo_434b4363e9")}</p>
        </div>
        <Button asChild><Link to={`/apps/chat/connect?provider=github&resume=${endpoint.id}&reconnect=1`}>{uiT("messages.reconnectGithub_aa7b6cd193")}</Link></Button>
        {(endpoint.lastError || endpoint.healthMessage) && <details className="text-sm">
          <summary className="cursor-pointer text-muted-foreground">{uiT("common.connectionDetails")}</summary>
          <p className="mt-2 break-words">{endpoint.lastError ?? endpoint.healthMessage}</p>
        </details>}
      </div>
    </section>
  );
}

export const GITHUB_APP_CREDENTIAL_FIELDS = ["privateKey", "webhookSecret", "clientSecret"] as const;
export type GitHubAppCredentialField = typeof GITHUB_APP_CREDENTIAL_FIELDS[number];
export type GitHubAppCredentials = { appId: string; privateKey: string; webhookSecret: string; clientSecret?: string };

function CredentialLabel({ id, label, help }: { id: string; label: string; help: string }) {
  const { t: uiT } = useUiTranslation();
  return <div className="flex items-center gap-1.5">
    <Label htmlFor={id}>{label}</Label>
    <Tooltip><TooltipTrigger asChild><button type="button" aria-label={uiT("messages.helpWith_43b3b45eda", { value0: label })} className="rounded-sm text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
      <CircleHelp className="size-3.5" aria-hidden="true" />
    </button></TooltipTrigger><TooltipContent className="max-w-xs">{help}</TooltipContent></Tooltip>
  </div>;
}

export function GitHubAppRecovery({ endpoint, reconnect, credentialFields, requireAllCredentialFields = false, rotateWebhookSecret = false, rotationAlreadyCommitted = false, onConnect, onExit }: {
  endpoint: ChatEndpoint;
  reconnect: boolean;
  credentialFields?: readonly GitHubAppCredentialField[];
  requireAllCredentialFields?: boolean;
  rotateWebhookSecret?: boolean;
  rotationAlreadyCommitted?: boolean;
  onConnect: (credentials?: GitHubAppCredentials) => Promise<void>;
  onExit: () => void;
}) {
  const { t: uiT } = useUiTranslation();
  const [replace, setReplace] = useState(!!credentialFields || !reconnect);
  const [credentials, setCredentials] = useState<GitHubAppCredentials>({ appId: endpoint.botExternalId ?? "", privateKey: "", webhookSecret: "" });
  const [privateKeyDraft, setPrivateKeyDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError, renderErrorText] = useLocalizedTextState<string>("");
  const [fileError, setFileError, renderFileErrorText] = useLocalizedTextState<string>("");
  const [rotationSecret, setRotationSecret] = useState("");
  const [rotationGeneration, setRotationGeneration] = useState<string | null>(null);
  const [rotationUncertain, setRotationUncertain] = useState(false);
  const needsPrivateKey = !credentialFields || credentialFields.includes("privateKey");
  const needsWebhookSecret = credentialFields ? credentialFields.includes("webhookSecret") : !reconnect && !["active", "paused", "revoked"].includes(endpoint.status);
  const appName = endpoint.botLabel ?? endpoint.setup?.github?.appName ?? "your existing App";
  const appIdInvalid = !!credentials.appId.trim() && !/^\d+$/.test(credentials.appId.trim());
  const keyInvalid = !!credentials.privateKey.trim() && !/-----BEGIN (?:RSA )?PRIVATE KEY-----/.test(credentials.privateKey);
  const keyLoaded = !!credentials.privateKey.trim() && !keyInvalid && !privateKeyDraft;
  const incomplete = credentialFields
    ? !credentialFields.length || appIdInvalid || keyInvalid || (requireAllCredentialFields
      ? credentialFields.some(field => !credentials[field]?.trim())
      : credentialFields.every(field => !credentials[field]?.trim()))
    : replace && (!credentials.appId.trim() || !credentials.privateKey.trim() || appIdInvalid || keyInvalid || (needsWebhookSecret && !credentials.webhookSecret.trim()));
  const actionLabel = pending ? "Checking GitHub…" : replace ? (reconnect ? "Verify and reconnect" : "Connect existing App") : "Reconnect saved App";
  async function connect() {
    setPending(true);
    setError("");
    try { await onConnect(replace ? credentials : undefined); }
    catch (cause) { setError.fromSource((cause instanceof Error ? { value: cause.message } : { value: "Could not reconnect GitHub. Try again.", key: "messages.couldNotReconnectGithub_5007edac43" })); }
    finally { setPending(false); }
  }
  async function checkSavedRotation(expected: string | null | undefined) {
    try {
      const saved = await chatEndpointsApi.get(endpoint.id);
      if (expected !== undefined && (saved.setup?.credentialRotationId ?? null) === expected) {
        setRotationUncertain(false);
        return true;
      }
      setRotationSecret("");
      setRotationGeneration(null);
      setError.fromSource({ value: "The webhook secret changed, but this page did not receive it. Generate another secret and update GitHub.", key: "messages.theWebhookSecretChanged_3f45f6f34f" });
    } catch {
      // A failed status read cannot establish that the earlier secret is current.
    }
    setRotationUncertain(true);
    return false;
  }
  async function generateSecret() {
    const previousGeneration = rotationGeneration ?? (rotationSecret ? undefined : endpoint.setup?.credentialRotationId ?? null);
    setPending(true);
    setError("");
    try {
      const result = await chatEndpointsApi.generateSetupSecret(endpoint.id);
      setRotationSecret(result.webhookSecret);
      setRotationGeneration(result.credentialRotationId ?? null);
      setRotationUncertain(false);
    } catch (cause) {
      setError.fromSource((cause instanceof Error ? { value: cause.message } : { value: "Could not generate the webhook secret. Try again.", key: "messages.couldNotGenerateThe_7a66ff44a6" }));
      setRotationUncertain(true);
      await checkSavedRotation(previousGeneration);
    }
    finally { setPending(false); }
  }
  return <div className="space-y-6">
    {reconnect && <div className="space-y-3">
      <p className="text-sm">{uiT("common.restore")}{" "}<strong>{appName}</strong>{" "}{uiT("messages.usingItsSavedCredentials_f314b15c96")}</p>
      <p className="text-sm text-muted-foreground">{uiT("messages.yourAgentRepositoryChoices_70596a0207")}</p>
    </div>}
    {rotateWebhookSecret && <section aria-label={uiT("messages.rotateWebhookSecret_e0e762da1d")} className="space-y-3">
      <h2 className="text-base font-semibold">{uiT("messages.rotateTheWebhookSecret_109896d072")}</h2>
      <p className="text-sm">{rotationAlreadyCommitted ? uiT("messages.theRotatedSecretIs_b5d0c35ede") : <>{uiT("messages.generateANewSecret_65a155ff6a")}{" "}<a href={gitHubAppSettingsUrl(endpoint)} target="_blank" rel="noreferrer" className="underline">{uiT("messages.githubAppSettings_0d112ffa24")}</a>{uiT("messages.githubMustVerifyThe_a43ed4d74e")}</>}</p>
      <p className="text-sm text-muted-foreground">{uiT("messages.generatingImmediatelyInvalidatesThe_b2906e4058")}</p>
      <Button type="button" variant="outline" disabled={pending} onClick={() => void generateSecret()}>{rotationSecret || rotationAlreadyCommitted ? uiT("messages.generateAnotherSecret_8c6f0bacc2") : uiT("messages.generateWebhookSecret_cfbc14dea1")}</Button>
      {rotationUncertain && <p role="status" className="text-sm">{uiT("messages.theActiveSecretIs_732460ec58")}</p>}
      {rotationUncertain && rotationSecret && <Button type="button" variant="outline" disabled={pending} onClick={async () => {
        setPending(true);
        try { if (await checkSavedRotation(rotationGeneration ?? undefined)) setError(""); }
        finally { setPending(false); }
      }}>{uiT("messages.checkSavedSecretStatus_f9fcdf284d")}</Button>}
      {rotationSecret && !rotationUncertain && <div className="space-y-2">
        <Label htmlFor="github-rotation-secret">{uiT("messages.newWebhookSecret_2c422ebf28")}</Label>
        <Input id="github-rotation-secret" type="password" autoComplete="off" disabled={pending} readOnly value={rotationSecret} />
        {!pending && <CopyText text={rotationSecret} ariaLabel="Copy webhook secret" className="text-sm underline">{uiT("messages.copyWebhookSecret_a6635b8ce0")}</CopyText>}
      </div>}
    </section>}
    {error && <div role="alert" className="space-y-2 rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm">
      <p className="font-medium">{rotateWebhookSecret ? uiT("messages.couldNotFinishSecret_7329597030") : replace ? uiT("messages.couldNotReconnectThis_d83574caf8") : uiT("messages.couldNotReconnectThe_14ca9f019a")}</p>
      <p className="break-words">{renderErrorText(error)}</p>
      <p>{rotateWebhookSecret ? uiT("messages.useTheNewestSecret_9323279432") : uiT("messages.tryAgainIfThe_a88096bf0a")}</p>
    </div>}
    {reconnect && !rotateWebhookSecret && !credentialFields && <Button variant="link" className="h-auto p-0" disabled={pending} onClick={() => { setReplace(!replace); setError(""); }}>
      {replace ? uiT("messages.useSavedCredentialsInstead_226b30afa3") : uiT("messages.replaceAppCredentials_6527b53672")}
    </Button>}
    {replace && <div className="space-y-6">
      <div className="space-y-2 text-sm">
        <h2 className="text-base font-semibold">{reconnect ? uiT("messages.replaceCredentialsForThe_0cf5ed2b7f") : uiT("messages.connectYourExistingGithub_9b919bdcab")}</h2>
        <p><a href={gitHubAppSettingsUrl(endpoint)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline">{uiT("messages.openGithubAppSettings_1395525a00")}<ExternalLink className="size-3.5" /></a>{" "}{uiT("messages.andChoose_566c1f30e5")}{" "}<strong>{appName}</strong>.</p>
        <p className="text-muted-foreground">{uiT("messages.ifItSOwned_0effc20d90")}</p>
        {credentialFields && <p className="text-muted-foreground">{uiT("messages.enterTheRequestedCredentials_7cee9aa7ab")}</p>}
      </div>
      {needsPrivateKey && <div className="space-y-2">
        <CredentialLabel id="github-app-id" label={uiT("messages.appId_3c2f1e20ab")} help="The numeric App ID on the GitHub App’s settings page. This is different from its Client ID or installation ID." />
        <p id="github-app-id-help" className="text-sm text-muted-foreground">{uiT("common.copy")}{" "}<strong>{uiT("messages.appId_3c2f1e20ab")}</strong>{" "}{uiT("messages.fromTheAppS_5d7b71b79e")}{" "}{reconnect && uiT("messages.theSavedIdIs_a55e4f35bf")}</p>
        <Input id="github-app-id" aria-describedby="github-app-id-help" inputMode="numeric" value={credentials.appId} disabled={pending} aria-invalid={appIdInvalid} onChange={event => setCredentials({ ...credentials, appId: event.target.value })} />
        {appIdInvalid && <p role="alert" className="text-sm text-destructive">{uiT("messages.useTheNumericApp_0e8fc54f2c")}</p>}
      </div>}
      {needsPrivateKey && <div className="space-y-2">
        <CredentialLabel id="github-private-key" label={uiT("messages.privateKey_477bf990a2")} help="Upload the .pem file downloaded from this GitHub App, or paste its entire contents, including the BEGIN and END lines." />
        <ol id="github-private-key-help" className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
          <li>{uiT("messages.inTheSameApp_6efd15a5c1")}{" "}<strong>{uiT("messages.credentialsKeyPairsNew_181a6a3d82")}</strong>{uiT("messages.onTheOlderSettings_8085be4e9a")}{" "}<strong>{uiT("messages.privateKeysGenerateA_97d6253bf8")}</strong>.</li>
          <li>{uiT("messages.uploadTheDownloaded_4c731a040d")}{" "}<strong>{uiT("messages.pem_64643c88fc")}</strong>{" "}{uiT("messages.fileBelowOrPaste_e704aa42f8")}</li>
        </ol>
        <p className="text-sm text-muted-foreground">{uiT("messages.youCanReuseA_e4ab5997d6")}</p>
        <Input type="file" accept=".pem" aria-label={uiT("messages.uploadPrivateKeyPem_917d8f6a5c")} disabled={pending} onChange={async event => {
          const file = event.target.files?.[0];
          if (!file) return;
          setFileError("");
          try {
            const privateKey = await file.text();
            setCredentials(current => ({ ...current, privateKey }));
            setPrivateKeyDraft("");
          } catch { setFileError.fromSource({ value: "Could not read this file. Try again or paste the key below.", key: "messages.couldNotReadThis_06b7e3ae9f" }); }
        }} />
        <Input id="github-private-key" type="password" autoComplete="off" placeholder={keyLoaded ? uiT("messages.pasteAReplacementPem_8dd1ed3486") : uiT("messages.orPasteTheComplete_7e25afcabe")} aria-describedby="github-private-key-help" disabled={pending} value={privateKeyDraft} aria-invalid={keyInvalid}
          onPaste={event => { event.preventDefault(); setCredentials({ ...credentials, privateKey: event.clipboardData.getData("text") }); setPrivateKeyDraft(""); setFileError(""); }}
          onChange={event => { setPrivateKeyDraft(event.target.value); setCredentials({ ...credentials, privateKey: event.target.value }); }} />
        {keyLoaded && <p role="status" className="text-sm">{uiT("messages.privateKeyLoadedPaste_0b0018ad92")}</p>}
        {keyInvalid && <p role="alert" className="text-sm text-destructive">{uiT("messages.useAPemPrivate_443c26ee71")}</p>}
        {fileError && <p role="alert" className="text-sm text-destructive">{renderFileErrorText(fileError)}</p>}
        <a className="inline-flex items-center gap-1 text-sm underline" href="https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/managing-private-keys-for-github-apps" target="_blank" rel="noreferrer">{uiT("messages.githubSPrivateKey_9793075cb1")}<ExternalLink className="size-3.5" /></a>
      </div>}
      {needsWebhookSecret && <div className="space-y-2">
        <CredentialLabel id="github-webhook-secret" label={uiT("messages.webhookSecret_342da97208")} help="The secret configured for this App’s webhook. It must match GitHub exactly." />
        <p className="text-sm text-muted-foreground">{uiT("messages.useTheSecretSaved_2ce549548b")}</p>
        <Input id="github-webhook-secret" type="password" autoComplete="off" disabled={pending} value={credentials.webhookSecret} onChange={event => setCredentials({ ...credentials, webhookSecret: event.target.value })} />
      </div>}
      {credentialFields?.includes("clientSecret") && <div className="space-y-2">
        <CredentialLabel id="github-client-secret" label={uiT("messages.clientSecret_4aded5faf1")} help="The client secret for this GitHub App’s user authentication. Leave the saved private key in place." />
        <Input id="github-client-secret" type="password" autoComplete="off" disabled={pending} value={credentials.clientSecret ?? ""} onChange={event => setCredentials({ ...credentials, clientSecret: event.target.value })} />
      </div>}
    </div>}
    <SetupWizardFooter onSaveExit={onExit} disabled={pending}>
      <Button aria-label={actionLabel} disabled={pending || incomplete || rotationUncertain || (rotateWebhookSecret && !rotationSecret && !rotationAlreadyCommitted)} onClick={() => void connect()}>
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
        <span className="sm:hidden" aria-hidden="true">{pending ? uiT("common.checking_ec963f") : reconnect ? uiT("common.reconnect") : uiT("common.connect")}</span>
        <span className="hidden sm:inline" aria-hidden="true">{actionLabel}</span>
      </Button>
    </SetupWizardFooter>
  </div>;
}
