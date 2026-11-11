import { useTranslation as useUiTranslation } from "@/i18n";
import { Blocks } from "lucide-react";
import { cn } from "@/lib/utils";

export function ConnectionProvenanceChip({
  connection,
  className,
}: {
  connection: {
    config?: Record<string, unknown> | null;
    credentialSource?: string;
    externalCredential?: { connectorUid?: string } | null;
  } | null | undefined;
  className?: string;
}) {
  const { t: uiT } = useUiTranslation();
  const chipClass = cn(
    "inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground",
    className,
  );
  if (connection?.credentialSource === "vercel_connect") {
    const connectorUid = connection.externalCredential?.connectorUid;
    return (
      <span
        className={chipClass}
        title={connectorUid ? uiT("messages.credentialsManagedByVercel_10f3e1aed8", { value0: connectorUid }) : uiT("messages.credentialsManagedByVercel_25308b6d7f")}
      >
        <Blocks className="h-3 w-3" />{uiT("messages.viaVercelConnect_d34e03fbdf")}</span>
    );
  }

  return null;
}
