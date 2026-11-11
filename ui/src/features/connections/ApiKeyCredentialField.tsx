import { localizedLabel } from "@/i18n/labels";
import { useTranslation as useUiTranslation } from "@/i18n";
import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Providers supply only credentials the current user is authorized to use.
 * Values are opaque connection references, never secret values. */
export function ApiKeyCredentialField({ options, connectionId, onConnectionChange, value, onChange,
  disabled, loading, error, providerName, keysUrl, label = "API key" }: {
  options: { id: string; label: string; disabled?: boolean }[];
  connectionId: string | null;
  onConnectionChange(id: string): void;
  value: string;
  onChange(value: string): void;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
  providerName: string;
  keysUrl: string;
  label?: string;
}) {
  const { t: uiT } = useUiTranslation();
  const id = useId();
  const choices = connectionId && !options.some(option => option.id === connectionId)
    ? [{ id: connectionId, label: loading ? "Checking saved API key…" : "Previously selected key · unavailable", disabled: true }, ...options] : options;
  return <div className="space-y-2">
    <Label htmlFor={id}>{label}</Label>
    {choices.length > 0 && <select id={id} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
      value={connectionId ?? ""} disabled={disabled} onChange={event => onConnectionChange(event.target.value)}>
      {choices.map(option => <option key={option.id} value={option.id} disabled={option.disabled}>{localizedLabel(option)}</option>)}
      <option value="">{uiT("messages.enterANewApi_9b6cc5e19d")}</option>
    </select>}
    {!connectionId && <Input id={choices.length ? `${id}-new` : id} aria-label={choices.length ? uiT("messages.newApiKey_e520a08228") : undefined}
      type="password" autoComplete="off" value={value} disabled={disabled}
      onChange={event => { onConnectionChange(""); onChange(event.target.value); }} placeholder={uiT("messages.pasteYourApiKey_a042e39420", { value0: providerName })} />}
    {loading && <p role="status" className="text-sm text-muted-foreground">{uiT("messages.checkingSavedApiKeys_b34650f622")}</p>}
    {error && <p role="alert" className="text-sm text-destructive">{uiT("messages.couldNotLoadSaved_ca7e37d865")}{" "}{error}</p>}
    <a href={keysUrl} target="_blank" rel="noreferrer" className="text-sm underline">{uiT("messages.getAn_13c7b2e12c")}{" "}{providerName}{" "}{uiT("messages.apiKey_bdf02cf0db")}</a>
  </div>;
}
