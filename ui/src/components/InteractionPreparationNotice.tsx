import { useTranslation as useUiTranslation } from "@/i18n";
import { Loader2 } from "lucide-react";

export function InteractionPreparationNotice() {
  const { t: uiT } = useUiTranslation();
  return (
    <div role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
      <Loader2 aria-hidden className="h-4 w-4 animate-spin" />{uiT("messages.preparingApproval_3f797b41f4")}</div>
  );
}
