import { useTranslation as useUiTranslation } from "@/i18n";
import { Button } from "@/components/ui/button";
import { InlineBanner } from "@/components/InlineBanner";
import { ConnectionChoiceList } from "../ConnectionChoiceList";

/** Shared presentation for account reuse, including the requested external app. */
export function RemoteMcpAccountChoice({
  providerName,
  upstreamServiceName,
  connections,
  pendingId,
  error,
  onSelect,
  onCancel,
  onConnectNew,
}: {
  providerName: string;
  upstreamServiceName?: string;
  connections: { id: string; name: string }[];
  pendingId?: string | null;
  error?: string | null;
  onSelect: (id: string) => void;
  onCancel?: () => void;
  onConnectNew: () => void;
}) {
  const { t: uiT } = useUiTranslation();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold">
          {upstreamServiceName
            ? uiT("messages.connectThrough_8db1053f06", { value0: upstreamServiceName, value1: providerName })
            : uiT("messages.connect_aeb7ebc744", { value0: providerName })}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{uiT("messages.useAnExistingConnection_a6155ab137")}</p>
      </div>
      {upstreamServiceName && (
        <InlineBanner compact>
          {providerName}{" "}{uiT("messages.isAnExternalService_03a1464873")}{" "}{upstreamServiceName}{uiT("messages.reusingThisAccountDoes_eab284612b")}</InlineBanner>
      )}
      <ConnectionChoiceList
        choices={connections.map((connection) => ({
          ...connection,
          description: "Provider account available",
        }))}
        pendingId={pendingId}
        onSelect={onSelect}
      />
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex items-center justify-between gap-3">
        <Button
          variant="ghost"
          disabled={Boolean(pendingId)}
          onClick={onCancel}
        >{uiT("common.cancel")}</Button>
        <Button disabled={Boolean(pendingId)} onClick={onConnectNew}>{uiT("messages.connectNew_99ecd0a950")}</Button>
      </div>
    </div>
  );
}
