import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ResponsibilityArea } from "@paperclipai/shared";
import { ChevronDown } from "lucide-react";
import { describeError } from "@/api/errors";
import { responsibilitiesApi } from "@/api/responsibilities";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { queryKeys } from "@/lib/queryKeys";
import { useTranslation } from "@/i18n";

type AreaRef = Pick<ResponsibilityArea, "id" | "title" | "status">;

/** Move a responsibility to another area (or out of every area). */
export function useMoveToArea(responsibilityId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (areaId: string | null) => responsibilitiesApi.update(responsibilityId, { areaId }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.responsibilities.all }),
  });
}

/**
 * The area choices as menu radio items: every area that can take it, then
 * "No area". Archived areas cannot take a responsibility, so only the current
 * one is listed when it is archived.
 */
export function AreaRadioItems({
  areas,
  value,
  onChange,
}: {
  areas: readonly AreaRef[];
  value: string | null;
  onChange: (areaId: string | null) => void;
}) {
  const { t } = useTranslation();
  const choices = areas.filter((area) => area.status !== "archived" || area.id === value);
  return (
    <DropdownMenuRadioGroup value={value ?? ""} onValueChange={(next) => onChange(next ? next : null)}>
      {choices.map((area) => (
        <DropdownMenuRadioItem key={area.id} value={area.id} disabled={area.status === "archived"}>
          {area.title}
          {area.status === "archived" ? ` ${t("messages.archived_a2d47ee372")}` : ""}
        </DropdownMenuRadioItem>
      ))}
      {choices.length > 0 ? <DropdownMenuSeparator /> : null}
      <DropdownMenuRadioItem value="">{t("messages.responsibilityNoArea")}</DropdownMenuRadioItem>
    </DropdownMenuRadioGroup>
  );
}

/** The area a responsibility sits under, as a button that moves it. */
export function AreaControl({
  responsibilityId,
  area,
  areas,
}: {
  responsibilityId: string;
  area: AreaRef | null;
  areas: readonly AreaRef[];
}) {
  const { t } = useTranslation();
  const move = useMoveToArea(responsibilityId);
  return (
    <span className="inline-flex flex-col gap-1">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="sm"
            variant="ghost"
            disabled={move.isPending}
            aria-label={area ? t("messages.areaAreaMoveToAnotherArea_7b20f46849", { area: area.title }) : t("messages.noAreaChooseOne_0e4c91d899")}
          >
            {area ? area.title : <span className="text-muted-foreground">{t("messages.responsibilityNoArea")}</span>}
            {area?.status === "archived" ? <span className="text-muted-foreground">{t("messages.archived_a2d47ee372")}</span> : null}
            <ChevronDown aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="max-h-(--sz-50vh) overflow-y-auto">
          <DropdownMenuLabel>{t("messages.moveToArea_d93b026f71")}</DropdownMenuLabel>
          <AreaRadioItems
            areas={area && !areas.some((candidate) => candidate.id === area.id) ? [area, ...areas] : areas}
            value={area?.id ?? null}
            onChange={(areaId) => {
              if (areaId !== (area?.id ?? null)) move.mutate(areaId);
            }}
          />
        </DropdownMenuContent>
      </DropdownMenu>
      {move.error ? (
        <span role="alert" className="text-xs text-destructive">
          {t("messages.couldnTMoveIt_e4b74a588c")} {describeError(move.error).body}
        </span>
      ) : null}
    </span>
  );
}
