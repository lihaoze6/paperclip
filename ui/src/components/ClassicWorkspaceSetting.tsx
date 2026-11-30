import { useTranslation as useUiTranslation } from "@/i18n";
import { useCompany } from "@/context/CompanyContext";
import { useCoordinatorWorkspaceEnabled } from "@/hooks/useCoordinatorWorkspaceEnabled";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ToggleSwitch } from "@/components/ui/toggle-switch";

export function ClassicWorkspaceSetting() {
  const { t: uiT } = useUiTranslation();
  const { selectedCompany } = useCompany();
  const workspace = useCoordinatorWorkspaceEnabled();
  const error = workspace.error instanceof Error ? workspace.error.message : null;
  return (
    <Card className="block bg-transparent p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <h3 id="classic-workspace-title" className="text-sm font-medium">{uiT("messages.classicWorkspace_9a6ee1922a")}</h3>
          <p id="classic-workspace-description" className="text-sm text-muted-foreground">{uiT("messages.useThePreviousWorkspace_f6ae6d04b2")}</p>
          <p className="text-xs text-muted-foreground">{uiT("messages.offByDefaultTurn_9ada3c16dd")}</p>
          {workspace.userId === "local-board" && (
            <p className="text-xs text-muted-foreground">{uiT("messages.thisLocalInstanceUses_ac7f7a0c09")}</p>
          )}
        </div>
        <ToggleSwitch
          checked={workspace.loaded && !workspace.enabled}
          disabled={!workspace.loaded || workspace.isSaving || !workspace.userId || !selectedCompany || !!workspace.error}
          aria-label={uiT("messages.enableClassicWorkspace_825aa3f31d")}
          aria-describedby="classic-workspace-description"
          onCheckedChange={(classicEnabled) => {
            if (!selectedCompany) return;
            void workspace.setEnabled(selectedCompany.id, !classicEnabled).catch(() => {});
          }}
        />
      </div>
      {workspace.isSaving && <p role="status" className="mt-3 text-sm text-muted-foreground">{uiT("messages.savingYourWorkspace_3ea91c6940")}</p>}
      {!workspace.loaded && <p role="status" className="mt-3 text-sm text-muted-foreground">{uiT("messages.loadingYourPreference_c765a3fba7")}</p>}
      {error && (
        <div role="alert" className="mt-3 flex items-center gap-2 text-sm text-destructive">
          <span>{uiT("messages.experimentalClassicWorkspaceError")} {error}</span>
          <Button variant="ghost" size="sm" onClick={() => { void workspace.retry(); }}>{uiT("common.retry")}</Button>
        </div>
      )}
    </Card>
  );
}
