import { useTranslation as useUiTranslation } from "@/i18n";
import { Button } from "@/components/ui/button";

export function AiConnectionLegacyNotice({
  onAdopt,
  readOnly = false,
}: {
  onAdopt: () => void;
  readOnly?: boolean;
}) {
  const { t: uiT } = useUiTranslation();
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border p-4">
      <h3 className="text-sm font-semibold">{uiT("messages.existingAuthenticationNotManaged_c836e59bd1")}</h3>
      <p className="text-sm text-muted-foreground">{uiT("messages.thisAgentKeepsIts_c88eb326a5")}</p>
      {!readOnly && (
        <Button variant="outline" className="self-start" onClick={onAdopt}>{uiT("messages.chooseAManagedConnection_7efd0256f5")}</Button>
      )}
    </div>
  );
}
