import { useTranslation as useUiTranslation } from "@/i18n";
import type { CostByAgent } from "@paperclipai/shared";
import { Badge } from "./ui/badge";

/** Use this group's ledger counts, never the page-wide estimate count. */
export function CostEstimateLabel({
  eventCount,
  estimatedEventCount,
}: Partial<Pick<CostByAgent, "eventCount" | "estimatedEventCount">>) {
  const { t: uiT } = useUiTranslation();
  if (!estimatedEventCount) return null;
  const allEstimated = estimatedEventCount === eventCount;
  return (
    <Badge
      variant="outline"
      className="font-normal text-muted-foreground"
      title={uiT("messages.estimatedCalculatedFromToken_5c4721c5fd", { value0: estimatedEventCount, value1: estimatedEventCount === 1 ? "charge" : "charges" })}
    >
      {allEstimated ? uiT("messages.estimated_b774599a9c") : uiT("messages.partiallyEstimated_4178459d7e")}
    </Badge>
  );
}
