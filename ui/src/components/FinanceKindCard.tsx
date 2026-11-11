import { pluralSuffix } from "@/i18n";
import { useTranslation as useUiTranslation } from "@/i18n";
import type { FinanceByKind } from "@paperclipai/shared";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { financeEventKindDisplayName, formatCents } from "@/lib/utils";

interface FinanceKindCardProps {
  rows: FinanceByKind[];
}

export function FinanceKindCard({ rows }: FinanceKindCardProps) {
  const { t: uiT } = useUiTranslation();
  return (
    <Card>
      <CardHeader className="px-4 pt-4 pb-1">
        <CardTitle className="text-base">{uiT("messages.financialEventMix_ca44745da6")}</CardTitle>
        <CardDescription>{uiT("messages.accountLevelChargesGrouped_61cc3a6edc")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2 px-4 pb-4 pt-3">
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">{uiT("messages.noFinanceEventsIn_66810e6a07")}</p>
        ) : (
          rows.map((row) => (
            <div
              key={`${row.eventKind}:${row.currency}`}
              className="flex items-center justify-between gap-3 border border-border px-3 py-2"
            >
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">{financeEventKindDisplayName(row.eventKind)}</div>
                <div className="text-xs text-muted-foreground">
                  {row.eventCount}{" "}{uiT("messages.event_b8e1f80bd7")}{pluralSuffix(row.eventCount)} · {row.billerCount}{" "}{uiT("messages.biller_116d3dda10")}{pluralSuffix(row.billerCount)}
                </div>
              </div>
              <div className="text-right tabular-nums">
                <div className="text-sm font-medium">{formatCents(row.netCents, row.currency)}</div>
                <div className="text-xs text-muted-foreground">
                  {formatCents(row.debitCents, row.currency)}{" "}{uiT("messages.debits_d227713057")}</div>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
