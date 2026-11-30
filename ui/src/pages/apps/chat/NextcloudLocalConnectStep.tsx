import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useTranslation as useUiTranslation } from "@/i18n";

const fields = [
  ["baseUrl", "messages.nextcloudLocalFieldBaseUrl", "text"],
  ["roomToken", "messages.nextcloudLocalFieldRoomToken", "text"],
  ["readerUser", "messages.nextcloudLocalFieldReaderUser", "text"],
  ["appPassword", "messages.nextcloudLocalFieldAppPassword", "password"],
  ["signingSecret", "messages.nextcloudLocalFieldSigningSecret", "password"],
  ["botExternalId", "messages.nextcloudLocalFieldBotExternalId", "text"],
  ["callbackUrl", "messages.nextcloudLocalFieldCallbackUrl", "text"],
] as const;

export function NextcloudLocalConnectStep(props: {
  field: (key: string, label: string, type?: string) => ReactNode;
  credentials: Record<string, string>;
  pending: boolean;
  repairing: boolean;
  onConnect: () => void;
}) {
  const { t: uiT } = useUiTranslation();
  return <div className="space-y-5">
    <div>
      <h1 className="text-xl font-bold">{uiT("messages.nextcloudLocalConnectTitle")}</h1>
      <p className="text-sm text-muted-foreground">{uiT("messages.nextcloudLocalConnectDescription")}</p>
    </div>
    {fields.map(([key, labelKey, type]) => <div key={key}>{props.field(key, uiT(labelKey), type)}</div>)}
    <p className="text-sm text-muted-foreground">{uiT("messages.nextcloudLocalConnectNote")}</p>
    <Button disabled={props.pending || (!props.repairing && fields.some(([key]) => !props.credentials[key]?.trim()))} onClick={props.onConnect}>
      {props.pending ? uiT("messages.nextcloudLocalVerifying") : props.repairing ? uiT("messages.nextcloudLocalReconnect") : uiT("messages.nextcloudLocalConnectAction")}
    </Button>
  </div>;
}
