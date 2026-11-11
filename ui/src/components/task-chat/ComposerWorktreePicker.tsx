import { localizedLabel, localizedDescription } from "@/i18n/labels";
import { useTranslation as useUiTranslation } from "@/i18n";
import { useMemo, type CSSProperties } from "react";
import { Folder, GitBranch, GitBranchPlus, Monitor } from "lucide-react";
import type { ExecutionWorkspaceSummary } from "@paperclipai/shared";
import { SearchableSelect, type SearchableSelectOption } from "@/components/SearchableSelect";
import { orderReusableExecutionWorkspaces } from "@/lib/reusable-execution-workspaces";

interface WorktreeOption extends SearchableSelectOption {
  mode: string;
  workspaceId?: string;
  description: string; descriptionKey?: string;
}

interface ComposerWorktreePickerProps {
  mode: string;
  workspaceId: string;
  workspaces: readonly ExecutionWorkspaceSummary[];
  onChange: (mode: string, workspaceId: string) => void;
  loading: boolean;
  error: boolean;
  onRetry: () => void;
  disabled?: boolean;
  mobile?: boolean;
  contentStyle?: CSSProperties;
  selectedWorkspaceLabel?: string;
}

const MODE_OPTIONS: WorktreeOption[] = [
  { key: "isolated_workspace", value: "isolated_workspace", mode: "isolated_workspace", label: "New worktree", labelKey: "messages.newWorktree_4f210afedc", description: "Start in an isolated checkout.", descriptionKey: "messages.optionCopy_3bbfcd455b" },
  { key: "shared_workspace", value: "shared_workspace", mode: "shared_workspace", label: "Project workspace", labelKey: "messages.projectWorkspace_ce016e7f0a", description: "Use the project's shared checkout.", descriptionKey: "messages.optionCopy_87c10cff37" },
  { key: "operator_branch", value: "operator_branch", mode: "operator_branch", label: "New branch", labelKey: "messages.newBranch_7f445154d6", description: "Create a branch in the project workspace.", descriptionKey: "messages.optionCopy_a18ecefdcc" },
  { key: "agent_default", value: "agent_default", mode: "agent_default", label: "Agent default", labelKey: "messages.agentDefault_90340504c6", description: "Let the agent choose its workspace.", descriptionKey: "messages.optionCopy_b267013841" },
  { key: "inherit", value: "inherit", mode: "inherit", label: "Project default", labelKey: "messages.projectDefault_e8cb80e5c5", description: "Use the project's worktree settings.", descriptionKey: "messages.optionCopy_6ae5d813ac" },
];

/** Reuses the searchable selector and the existing workspace recency ordering. */
export function ComposerWorktreePicker({
  mode, workspaceId, workspaces, onChange, loading, error, onRetry,
  disabled, mobile, contentStyle, selectedWorkspaceLabel,
}: ComposerWorktreePickerProps) {
  const { t: uiT } = useUiTranslation();
  const groups = useMemo(() => [
    { id: "new", options: [MODE_OPTIONS[0]!] },
    {
      id: "reuse", label: "Reuse a worktree",
      options: orderReusableExecutionWorkspaces(workspaces).map((workspace): WorktreeOption => ({
        key: `reuse:${workspace.id}`, value: `reuse:${workspace.id}`,
        workspaceId: workspace.id, mode: "reuse_existing", label: workspace.name,
        description: workspace.branchName ?? "Existing workspace",
        searchText: `${workspace.branchName ?? ""} ${workspace.id}`,
      })),
    },
    {
      id: "other", label: "Other options",
      options: MODE_OPTIONS.filter((option) => option.mode === "shared_workspace"
        || (option.mode !== "isolated_workspace" && option.mode === mode)),
    },
  ], [mode, workspaces]);

  const value = mode === "reuse_existing" ? `reuse:${workspaceId}` : mode;
  return (
    <SearchableSelect<string, WorktreeOption>
      value={value}
      groups={groups}
      onValueChange={(_, option) => onChange(option.mode, option.workspaceId ?? "")}
      placeholder={uiT("messages.worktrees_aec2f93d67")}
      triggerAriaLabel="Worktrees"
      mobileTitle="Worktrees"
      searchPlaceholder="Search worktrees..."
      emptyMessage={uiT("messages.noMatchingWorktrees_220f59569a")}
      disabled={disabled}
      modal={mobile}
      contentStyle={contentStyle}
      contentWidth="auto"
      className="min-w-0 flex-1 sm:flex-none sm:max-w-72"
      triggerClassName="h-8 gap-1.5 border-0 bg-transparent px-2 text-xs font-medium shadow-none hover:bg-accent focus-visible:bg-accent focus-visible:ring-0"
      renderValue={(option) => (
        <span className="flex min-w-0 items-center gap-1.5">
          <GitBranch className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">
            <span className="hidden text-muted-foreground sm:inline">{uiT("messages.worktrees_0b4b48f7b6")}{" "}</span>
            {option?.label ?? selectedWorkspaceLabel ?? uiT("messages.selectWorktree_0b86e7de2c")}
          </span>
        </span>
      )}
      renderOption={(option) => {
        const Icon = option.workspaceId ? GitBranch : option.mode === "isolated_workspace" ? GitBranchPlus
          : option.mode === "agent_default" ? Monitor : option.mode === "operator_branch" ? GitBranch : Folder;
        return (
          <>
            <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            <span className="flex min-w-0 flex-col">
              <span className="truncate">{localizedLabel(option)}</span>
              <span className="truncate text-xs text-muted-foreground">{localizedDescription(option)}</span>
            </span>
          </>
        );
      }}
      listFooter={loading || error || workspaces.length === 0 ? (
        <div className="border-t border-border px-3 py-2 text-xs text-muted-foreground" role="status">
          {loading ? uiT("messages.loadingExistingWorktrees_d52f3d5ac8") : error ? (
            <span className="flex items-center justify-between gap-2">{uiT("messages.couldnTLoadWorktrees_33ebd59042")}<button type="button" className="rounded px-2 py-1 text-foreground hover:bg-accent" onClick={onRetry}>{uiT("common.retry")}</button>
            </span>
          ) : uiT("messages.noExistingWorktreesYet_3024c664e2")}
        </div>
      ) : undefined}
    />
  );
}
