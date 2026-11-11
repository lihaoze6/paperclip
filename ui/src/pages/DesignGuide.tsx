import { useTranslation as useUiTranslation } from "@/i18n";
import { SpekoPhoneLineForm } from "@/components/voice/SpekoPhoneLine";
import { SpekoIncomingCallCard } from "@/components/voice/SpekoIncomingCalls";
import { SpekoCallHistoryView, SpekoCallActivityItem, SpekoUnapprovedCallActivityItem } from "@/components/voice/SpekoCallHistory";
import { SpekoPhoneCallbackForm } from "@/components/voice/SpekoPhoneCallback";
import { SpekoProviderSetup } from "@/components/voice/SpekoProviderSetup";
import { VoiceControls } from "@/components/voice/VoiceControls";
import { VoiceTranscript } from "@/components/voice/VoiceTranscript";
import { AnimatedDialogContent } from "@/components/AnimatedDialogContent";
import { MuseConnectionDetails } from "@/components/MuseRunnerConnection";
import { ExternalAgentPresetPicker, DotConnectionChecks, MuseConnectionChecks } from "@/components/new-agent/ExternalAgentInviteContent";
import { AgentMailApiKeyField } from "@/features/connections/AgentMailApiKeyField";
import { TaskBrowserFooter } from "@/components/task-side-panel/TaskBrowserFooter";
import { TaskBrowserActivity } from "@/components/task-side-panel/TaskBrowserActivity";
import type { TaskBrowser } from "@paperclipai/shared";
import { DispositionRecoveryNotice } from "../components/DispositionRecoveryNotice";
import { CloudSignIn } from "../components/CloudSignIn";
import { CloudAccessError } from "../components/CloudAccessGate";
import { SetupPrompt } from "./apps/chat/SetupPrompt";
import { MediaArtifactCard } from "@/components/artifacts/MediaArtifactCard";

import { SkillSourceTree } from "./skills/SkillSourceTree";
import { SkillBinaryFile } from "../components/SkillBinaryFile";
import { WebhookUrlWarning } from "@/components/routine-triggers/WebhookUrlWarning";
import { SetupWizardNavigation, SetupWizardFooter } from "../components/SetupWizard";
import { RemoteMcpDesignExample } from "@/features/connections/remote-mcp/RemoteMcpDesignExample";
import { AgentConversationSidebar } from "@/components/AgentConversationSidebar";
import { AgentChatPicker } from "@/components/AgentChatPicker";
import { TaskChatProjectCreatedCard } from "@/components/task-chat/TaskChatProjectCreatedCard";
import { TextAttachmentPreview } from "@/components/task-side-panel/TaskAttachmentPanel";
import { AnnouncementCard } from "@/components/AnnouncementCard";
import { announcementPreview, announcementAnimationPreview, announcementAnimationPreviewSrc } from "@/lib/announcement-preview";
import { TaskDetailTasksPanel } from "@/components/task-detail/TaskDetailTasksPanel";
import { AiConnectionDesignExamples } from "@/components/ai-connections/AiConnectionDesignExamples";
import { SavedProviderKeySelect } from "../components/onboarding/SavedProviderKeySelect";
import { AgentAvatar } from "@/components/AgentAvatar";
import { AgentCharacter } from "@/components/AgentCharacter";
import { AGENT_PALETTE_IDS, appearanceForPalette } from "@paperclipai/shared";
import { RepositoryEditor } from "@/components/RepositoryEditor";
import { TaskChatRunnerActivityGroup } from "@/components/task-chat/TaskChatRunnerActivityGroup";
import { TaskChatMarker } from "@/components/task-chat/TaskChatMarker";
import { TaskChatComposer } from "@/components/task-chat/TaskChatComposer";
import { ComposerAddMenu, ComposerModeChip } from "@/components/task-chat/ComposerAddMenu";
import type { IssueWorkMode } from "@paperclipai/shared";
import { TaskTreeControlDialog, TaskTreeControlMenuItems } from "@/components/TaskTreeControls";
import { useState } from "react";
import {
  BookOpen,
  Bot,
  Check,
  ChevronDown,
  CircleDot,
  Command as CommandIcon,
  DollarSign,
  Hexagon,
  History,
  Inbox,
  LayoutDashboard,
  ListTodo,
  Mail,
  Plus,
  Search,
  Settings,
  Target,
  Trash2,
  Upload,
  User,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Badge } from "@/components/ui/badge";
import { InlineBanner } from "@/components/InlineBanner";
import { BuiltInLifecycleChip } from "@/components/BuiltInAgentBadges";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable-panels";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
  DropdownMenuShortcut,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Command,
  CommandInput,
  CommandList,
  CommandGroup,
  CommandItem,
  CommandEmpty,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@/components/ui/avatar";
import { AgentCapsule, AGENT_GRADIENT_COUNT } from "@/components/AgentCapsule";
import { AgentRunCard } from "@/components/ActiveAgentsPanel";
import { StatusBadge, IssueStatusBadge } from "@/components/StatusBadge";
import { StatusIcon } from "@/components/StatusIcon";
import { EnforcementBanner } from "@/components/EnforcementBanner";
import { ActionCard, ActionCardMobile, BindingsTable } from "@/components/actions/ActionCard";
import { PriorityIcon } from "@/components/PriorityIcon";
import { SHOW_TASK_PRIORITY_UI } from "@/lib/ui-flags";
import { agentStatusDot, agentStatusDotDefault } from "@/lib/status-colors";
import { EntityRow } from "@/components/EntityRow";
import { EmptyState } from "@/components/EmptyState";
import { MetricCard } from "@/components/MetricCard";
import { FilterBar, type FilterValue } from "@/components/FilterBar";
import { InlineEditor } from "@/components/InlineEditor";
import { PageSkeleton } from "@/components/PageSkeleton";
import { TaskChatLoadingShell } from "@/components/task-chat/TaskChatLoadingShell";
import { Identity } from "@/components/Identity";
import { AppLogo } from "@/pages/apps/AppLogo";
import { IssueReferencePill } from "@/components/IssueReferencePill";
import { LockedIssueChip } from "@/components/LockedIssueChip";
import { MembershipAction } from "@/components/MembershipAction";
import { IssueOutputSection } from "@/components/issue-output/IssueOutputSection";
import { EnvironmentVariablesEditor } from "@/components/environment-variables-editor";
import { IssueThreadInteractionCard } from "@/components/IssueThreadInteractionCard";
import {
  connectedConnectionIntentInteraction,
  issueThreadInteractionFixtureMeta,
  pendingConnectionIntentInteraction,
  retryConnectionIntentInteraction,
} from "@/fixtures/issueThreadInteractionFixtures";
import type { CompanySecret, EnvBinding, Issue } from "@paperclipai/shared";
import { CollectionToolbar } from "@/components/CollectionToolbar";
import { IssueRow } from "@/components/IssueRow";
import {
  EnvInputsList,
  ExternalSourcesList,
  RequiredSkillsList,
  StepSkillPlan,
  StepSourcePolicy,
  TeamCard,
  TeamHierarchyPreview,
  TeamRow,
} from "@/pages/TeamCatalog";
import {
  currentInstalledState,
  onboardingTeams,
  optionalTeam,
  outOfDateInstalledState,
  sampleSkillPreparations,
  sampleTeam,
  warnTeam,
} from "@/pages/TeamCatalog.fixtures";
import type { IssueWorkProduct } from "@paperclipai/shared";

/* ------------------------------------------------------------------ */
/*  Sample data for the Issue Output surface showcase                  */
/* ------------------------------------------------------------------ */

function sampleOutput(
  id: string,
  attachmentId: string,
  contentType: string,
  filename: string,
  opts: { byteSize: number; isPrimary?: boolean; createdAt: string },
): IssueWorkProduct {
  const contentPath = `/api/attachments/${attachmentId}/content`;
  return {
    id,
    companyId: "demo-company",
    projectId: null,
    issueId: "demo-issue",
    executionWorkspaceId: null,
    runtimeServiceId: null,
    type: "artifact",
    provider: "paperclip",
    externalId: null,
    title: filename,
    url: null,
    status: "active",
    reviewState: "none",
    isPrimary: Boolean(opts.isPrimary),
    healthStatus: "unknown",
    summary: null,
    createdByRunId: null,
    createdAt: new Date(opts.createdAt),
    updatedAt: new Date(opts.createdAt),
    metadata: {
      attachmentId,
      contentType,
      byteSize: opts.byteSize,
      contentPath,
      openPath: contentPath,
      downloadPath: `${contentPath}?download=1`,
      originalFilename: filename,
    },
  } as IssueWorkProduct;
}

const DESIGN_GUIDE_OUTPUTS: IssueWorkProduct[] = [
  sampleOutput("wp-vid", "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", "video/mp4", "q3-summary.mp4", {
    byteSize: 19_293_798,
    isPrimary: true,
    createdAt: "2026-05-30T12:00:00Z",
  }),
  sampleOutput("wp-pdf", "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", "application/pdf", "talking-points.pdf", {
    byteSize: 421_888,
    createdAt: "2026-05-30T11:52:00Z",
  }),
];

const DESIGN_GUIDE_DEGRADED_OUTPUTS: IssueWorkProduct[] = [
  {
    ...sampleOutput("wp-broken", "cccccccc-cccc-4ccc-8ccc-cccccccccccc", "video/mp4", "corrupt-output.mp4", {
      byteSize: 0,
      isPrimary: true,
      createdAt: "2026-05-30T12:01:00Z",
    }),
    // Strip the path metadata so it fails the shared artifact schema.
    metadata: { attachmentId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc", contentType: "video/mp4" },
  } as IssueWorkProduct,
];

const DESIGN_GUIDE_TASK = {
  id: "design-guide-task",
  identifier: "PAP-427",
  title: "Reconcile the navigation model across operator surfaces",
  status: "in_progress",
  priority: "medium",
  blockerAttention: false,
} as unknown as Issue;

/* ------------------------------------------------------------------ */
/*  Section wrapper                                                    */
/* ------------------------------------------------------------------ */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
        {title}
      </h3>
      <Separator />
      {children}
    </section>
  );
}

function SubSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium">{title}</h4>
      {children}
    </div>
  );
}

// Onboarding seam (design §6 + §12.5): the TeamCard tile in its "Pick a starter
// team" 3-col grid, with the first defaultInstall tile selected.
function TeamCardShowcase() {
  const [selectedId, setSelectedId] = useState(onboardingTeams[0]?.id ?? null);
  return (
    <div className="grid max-w-2xl gap-4 md:grid-cols-2 lg:grid-cols-3">
      {onboardingTeams.map((team) => (
        <TeamCard
          key={team.id}
          team={team}
          selected={team.id === selectedId}
          onSelect={() => setSelectedId(team.id)}
        />
      ))}
    </div>
  );
}

// Reusable environment-variables editor: one shared grid, in-field source
// switch, fuzzy secret picker, sensitive-value detection, inline health.
const DESIGN_GUIDE_SECRETS: CompanySecret[] = [
  {
    id: "dg-github",
    companyId: "dg",
    scope: "company",
    ownerUserId: null,
    userSecretDefinitionId: null,
    key: "github_token",
    name: "GITHUB_TOKEN",
    provider: "local_encrypted",
    status: "active",
    managedMode: "paperclip_managed",
    externalRef: null,
    providerConfigId: null,
    providerMetadata: null,
    latestVersion: 3,
    description: null,
    lastResolvedAt: null,
    lastRotatedAt: null,
    deletedAt: null,
    createdByAgentId: null,
    createdByUserId: null,
    createdAt: new Date("2026-03-01T10:00:00.000Z"),
    updatedAt: new Date("2026-03-01T10:00:00.000Z"),
  },
  {
    id: "dg-db",
    companyId: "dg",
    scope: "company",
    ownerUserId: null,
    userSecretDefinitionId: null,
    key: "db_connection",
    name: "DB_CONNECTION",
    provider: "local_encrypted",
    status: "active",
    managedMode: "paperclip_managed",
    externalRef: null,
    providerConfigId: null,
    providerMetadata: null,
    latestVersion: 3,
    description: null,
    lastResolvedAt: null,
    lastRotatedAt: null,
    deletedAt: null,
    createdByAgentId: null,
    createdByUserId: null,
    createdAt: new Date("2026-03-01T10:00:00.000Z"),
    updatedAt: new Date("2026-03-01T10:00:00.000Z"),
  },
];

function EnvironmentVariablesEditorShowcase() {
  const [env, setEnv] = useState<Record<string, EnvBinding>>({
    NODE_ENV: { type: "plain", value: "production" },
    GH_TOKEN: { type: "secret_ref", secretId: "dg-github", version: "latest" },
    DB_URL: { type: "secret_ref", secretId: "dg-db", version: 3 },
    STRIPE_API_KEY: { type: "plain", value: "demo-value-not-a-credential" },
  });
  return (
    <div className="max-w-(--sz-640px) rounded-md border border-border p-4">
      <EnvironmentVariablesEditor
        value={env}
        secrets={DESIGN_GUIDE_SECRETS}
        onChange={(next) => setEnv(next ?? {})}
        onCreateSecret={async (name) => ({
          ...DESIGN_GUIDE_SECRETS[0]!,
          id: `dg-${name}`,
          key: name,
          name: name.toUpperCase(),
          latestVersion: 1,
        })}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Color swatch                                                       */
/* ------------------------------------------------------------------ */

function Swatch({ name, cssVar }: { name: string; cssVar: string }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="h-8 w-8 rounded-md border border-border shrink-0"
        style={{ backgroundColor: `var(${cssVar})` }}
      />
      <div>
        <p className="text-xs font-mono">{cssVar}</p>
        <p className="text-xs text-muted-foreground">{name}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

function TaskExecutionControlsExample() {
  const { t: uiT } = useUiTranslation();
  const [running, setRunning] = useState(true);
  const [dialogMode, setDialogMode] = useState<"resume" | "cancel" | "restore" | null>(null);
  const [wake, setWake] = useState(true);
  return <div className="max-w-xl space-y-4">
    <div className="w-52 rounded-md border border-border p-1">
      <TaskTreeControlMenuItems scope="subtree" canPause={running} canResume={!running} canCancel canRestore={!running}
        onPause={() => setRunning(false)} onResume={() => setDialogMode("resume")}
        onCancel={() => setDialogMode("cancel")} onRestore={() => setDialogMode("restore")} />
    </div>
    <p className="text-sm text-muted-foreground">{running ? uiT("messages.runningTypeToSwitch_bd880c322c") : uiT("messages.pausedResumeFromThe_43c034ff37")}</p>
    <TaskChatProjectCreatedCard item={{ id: "design-project", kind: "project_created", projectId: "example-project", name: "Onboarding improvements", description: "Help new teams reach their first useful result.", timestamp: "2026-09-11T00:00:00Z", repositories: [{ id: "1", name: "paperclipai/paperclip", url: "https://github.com/paperclipai/paperclip" }] }} />
    {!running ? <TaskChatMarker item={{ id: "design-cancelled", kind: "marker", variant: "interrupted", tone: "neutral", label: "Run cancelled", detail: "The run was cancelled before returning an answer.", collapsible: true }} /> : null}
    <TaskChatComposer pause={!running ? { scope: "subtree", onResume: () => setDialogMode("resume") } : null} onAdd={async () => {}} workMode="standard" stopScope="subtree" onStop={running ? async () => setRunning(false) : undefined} />
    <TaskTreeControlDialog open={dialogMode !== null} onOpenChange={(open) => { if (!open) setDialogMode(null); }}
      mode={dialogMode ?? "cancel"} scope="subtree" affectedCount={3} affectedAgentCount={2} loading={false} pending={false} valid
      wakeAgents={wake} onWakeAgentsChange={setWake} onRetry={() => {}}
      onApply={() => { setRunning(dialogMode !== "cancel" && wake); setDialogMode(null); }} />
  </div>;
}

function TaskPendingInputExample() {
  const { t: uiT } = useUiTranslation();
  const [open, setOpen] = useState(true);
  const [pending, setPending] = useState(true);
  return <div className="max-w-xl">
    <TaskChatComposer
      onAdd={async () => {}}
      workMode="standard"
      takeover={pending && open ? {
        id: "design-question",
        label: "Question",
        pendingCount: 1,
        content: <div className="space-y-3 text-sm">
          <p>{uiT("messages.shouldTheAgentUse_64d16fe20c")}</p>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => setPending(false)}>{uiT("messages.useDraft_15e45f1ce7")}</Button>
            <Button size="sm" variant="outline" onClick={() => setPending(false)}>{uiT("messages.startFresh_652aceea79")}</Button>
          </div>
        </div>,
        onDismiss: () => setOpen(false),
        onSkip: () => setPending(false),
      } : null}
      pendingTakeover={pending ? { count: 1, label: "Question", onOpen: () => setOpen(true) } : null}
    />
  </div>;
}

function AgentChatPickerExample() {
  const { t: uiT } = useUiTranslation();
  const [state, setState] = useState<"closed" | "empty" | "loading" | "error">("closed");
  return <div className="flex flex-wrap gap-2">
    <Button variant="outline" onClick={() => setState("empty")}>{uiT("messages.emptyPicker_ee2e925e71")}</Button>
    <Button variant="outline" onClick={() => setState("loading")}>{uiT("messages.loadingPicker_e7a00dc85f")}</Button>
    <Button variant="outline" onClick={() => setState("error")}>{uiT("messages.failedPicker_7c4d2b0779")}</Button>
    <AgentChatPicker agents={[]} open={state !== "closed"} onOpenChange={(open) => { if (!open) setState("closed"); }} onSelect={() => {}}
      loading={state === "loading"} error={state === "error" ? new Error("Unavailable") : null} onRetry={() => setState("empty")} />
  </div>;
}

function ComposerActionsExample() {
  const { t: uiT } = useUiTranslation();
  const [mode, setMode] = useState<IssueWorkMode>("standard");
  return <div className="flex max-w-xl items-center gap-2 rounded-xl border border-border bg-card p-3">
    <ComposerAddMenu mode={mode} onModeChange={setMode} onAttachFile={() => {}} onGoal={() => {}} />
    <ComposerModeChip mode={mode} onRemove={() => setMode("standard")} />
    <span className="ml-auto text-xs text-muted-foreground">{uiT("messages.plusMenuRemovableMode_8cfb3263ea")}</span>
  </div>;
}

export function DesignGuide() {
  const { t: uiT } = useUiTranslation();
  const [agentmailDemoKey, setAgentmailDemoKey] = useState("");
  const [wizardStep, setWizardStep] = useState(0);
  const [status, setStatus] = useState("todo");
  const [priority, setPriority] = useState("medium");
  const [selectValue, setSelectValue] = useState("in_progress");
  const [menuChecked, setMenuChecked] = useState(true);
  const [collapsibleOpen, setCollapsibleOpen] = useState(false);
  const [inlineText, setInlineText] = useState("Click to edit this text");
  const [inlineTitle, setInlineTitle] = useState("Editable Title");
  const [inlineDesc, setInlineDesc] = useState(
    "This is an editable description. Click to edit it — the textarea auto-sizes to fit the content without layout shift."
  );
  const [filters, setFilters] = useState<FilterValue[]>([
    { key: "status", label: "Status", value: "Active" },
    // PAP-411: priority filter demo row suppressed while SHOW_TASK_PRIORITY_UI is off.
    ...(SHOW_TASK_PRIORITY_UI
      ? [{ key: "priority", label: "Priority", value: "High" } as FilterValue]
      : []),
  ]);
  const [allowExternal, setAllowExternal] = useState(false);
  const [allowUnpinned, setAllowUnpinned] = useState(false);
  const [allowLocalPath, setAllowLocalPath] = useState(false);

  return (
    <div className="space-y-10 max-w-4xl">
      {/* Page header */}
      <div>
        <h2 className="text-xl font-bold">{uiT("messages.designGuide_fb85946778")}</h2>
        <p className="text-sm text-muted-foreground mt-1">{uiT("messages.everyComponentStyleAnd_11b92d42c7")}</p>
      </div>

      {/* ============================================================ */}
      {/*  COVERAGE                                                     */}
      {/* ============================================================ */}
      <Section title={uiT("messages.componentCoverage_0ce7e43e9b")}>
        <p className="text-sm text-muted-foreground">{uiT("messages.thisPageShouldBe_87a2a492ec")}</p>
        <div className="grid gap-6 md:grid-cols-2">
          <SubSection title={uiT("messages.uiPrimitives_8d9de12fe1")}>
            <div className="flex flex-wrap gap-2">
              {[
                "avatar", "badge", "breadcrumb", "button", "card", "checkbox", "collapsible",
                "command", "dialog", "dropdown-menu", "input", "label", "popover", "resizable-panels",
                "scroll-area", "select", "separator", "sheet", "skeleton", "tabs", "textarea", "tooltip",
              ].map((name) => (
                <Badge key={name} variant="outline" className="font-mono text-(length:--text-nano)">
                  {name}
                </Badge>
              ))}
            </div>
          </SubSection>
          <SubSection title={uiT("messages.appComponents_3513abbd3f")}>
            <div className="flex flex-wrap gap-2">
              {[
                "StatusBadge", "StatusIcon", "PriorityIcon", "EntityRow", "EmptyState", "MetricCard",
                "FilterBar", "InlineEditor", "PageSkeleton", "Identity", "CommentThread", "MarkdownEditor",
                "PropertiesPanel", "Sidebar", "CommandPalette", "EnvironmentVariablesEditor",
                "InlineBanner", "BuiltInAgentGate", "BuiltInLifecycleChip", "CollectionToolbar",
                "IssueRow", "ContextualSidebarFrame",
              ].map((name) => (
                <Badge key={name} variant="ghost" className="font-mono text-(length:--text-nano)">
                  {name}
                </Badge>
              ))}
            </div>
          </SubSection>
        </div>
      </Section>

      <Section title={uiT("messages.announcements_fe02680f24")}>
        <div className="grid gap-4 md:grid-cols-2">
          <AnnouncementCard announcement={announcementAnimationPreview} imageSrc="/announcement-preview.svg" animationSrc={announcementAnimationPreviewSrc} onDismiss={() => {}} />
          <AnnouncementCard announcement={announcementPreview} imageSrc="/announcement-preview.svg" onDismiss={() => {}} />
          <AnnouncementCard announcement={{ ...announcementPreview, image: undefined, secondaryLink: undefined }} onDismiss={() => {}} />
        </div>
      </Section>

      <Section title={uiT("messages.taskExecutionControls_c914f18daf")}>
        <TaskExecutionControlsExample />
      </Section>

      <Section title={uiT("messages.composerActions_308976e546")}>
        <ComposerActionsExample />
      </Section>

      <Section title={uiT("messages.taskCollection_dad6954248")}>
        <p className="max-w-prose text-sm text-muted-foreground">{uiT("messages.collectiontoolbarOwnsSharedGeometry_0c62113c2c")}</p>
        <CollectionToolbar
          context={<span className="text-sm font-medium">{uiT("common.recentTasks")}</span>}
          search={<Input aria-label={uiT("messages.searchTaskCollectionExample_386bdeb611")} placeholder={uiT("common.searchTasks")} />}
          controls={<Button variant="outline" size="sm">{uiT("common.filter")}</Button>}
          actions={<Button size="sm">{uiT("common.newTask")}</Button>}
          feedback={<span className="text-xs text-muted-foreground">{uiT("messages.taskUpdatedNewestFirst_2d381e3ed9")}</span>}
        />
        <div className="overflow-hidden rounded-lg border border-border">
          <IssueRow
            issue={DESIGN_GUIDE_TASK}
            presentation="task"
            unreadState="visible"
            metadata={<span className="text-xs text-muted-foreground">{uiT("messages.updatedMAgo_6991a5b75f")}</span>}
            actions={<Button variant="ghost" size="xs">{uiT("common.more")}</Button>}
          />
        </div>
      </Section>

      <Section title={uiT("messages.themeToggle_cafbda6ab5")}>
        <SubSection title={uiT("messages.variants_63d2643b05")}>
          <div className="flex max-w-sm flex-col items-start gap-3">
            <ThemeToggle />
            <ThemeToggle variant="menu-action" />
            <ThemeToggle variant="compact-menu-action" />
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  COLORS                                                       */}
      {/* ============================================================ */}
      <Section title={uiT("messages.colors_88c45d9e52")}>
        <SubSection title={uiT("messages.core_70ea1983c9")}>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Swatch name="Background" cssVar="--background" />
            <Swatch name="Foreground" cssVar="--foreground" />
            <Swatch name="Card" cssVar="--card" />
            <Swatch name="Primary" cssVar="--primary" />
            <Swatch name="Primary foreground" cssVar="--primary-foreground" />
            <Swatch name="Secondary" cssVar="--secondary" />
            <Swatch name="Muted" cssVar="--muted" />
            <Swatch name="Muted foreground" cssVar="--muted-foreground" />
            <Swatch name="Accent" cssVar="--accent" />
            <Swatch name="Destructive" cssVar="--destructive" />
            <Swatch name="Border" cssVar="--border" />
            <Swatch name="Ring" cssVar="--ring" />
          </div>
        </SubSection>

        <SubSection title={uiT("messages.sidebar_f7efa7bc1f")}>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Swatch name="Sidebar" cssVar="--sidebar" />
            <Swatch name="Sidebar border" cssVar="--sidebar-border" />
          </div>
        </SubSection>

        <SubSection title={uiT("messages.chart_3e5b90ae05")}>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Swatch name="Chart 1" cssVar="--chart-1" />
            <Swatch name="Chart 2" cssVar="--chart-2" />
            <Swatch name="Chart 3" cssVar="--chart-3" />
            <Swatch name="Chart 4" cssVar="--chart-4" />
            <Swatch name="Chart 5" cssVar="--chart-5" />
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  TYPOGRAPHY                                                   */}
      {/* ============================================================ */}
      <Section title={uiT("messages.runnerActivity_4da41ca2c5")}>
        <TaskChatRunnerActivityGroup item={{ id: "design-runner-activity", kind: "activity_phase", active: true, summary: "", interstitial: { id: "design-runner-commentary", kind: "message", author: "agent", text: "I’ll inspect the activity feed and check the layout.", interstitial: true }, items: [
          { id: "design-runner-read", kind: "tool", name: "read", target: "TaskChatRunnerTurn.tsx", status: "completed", detail: "Found the activity groups." },
          { id: "design-runner-check", kind: "tool", name: "exec_command", target: "pnpm check:token-gates", status: "in_progress" },
        ] }} />
        <TaskChatRunnerActivityGroup item={{ id: "design-runner-completed", kind: "activity_phase", active: false, summary: "", items: [
          { id: "design-completed-read", kind: "tool", name: "read", target: "TaskChatRunnerTurn.tsx", status: "completed", detail: "Read the activity groups." },
          { id: "design-completed-check", kind: "tool", name: "exec_command", target: "pnpm check:token-gates", status: "failed", detail: "A token check needs another pass." },
        ] }} />
      </Section>

      <Section title={uiT("messages.typography_cab94aba84")}>
        <div className="space-y-3">
          <h2 className="text-xl font-bold">{uiT("messages.pageTitleTextXl_330ad43ba4")}</h2>
          <h2 className="text-lg font-semibold">{uiT("messages.sectionTitleTextLg_7ea638dc6f")}</h2>
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{uiT("messages.sectionHeadingTextSm_42b0aa5754")}</h3>
          <p className="text-sm font-medium">{uiT("messages.cardTitleTextSm_3791e01e57")}</p>
          <p className="text-sm font-semibold">{uiT("messages.cardTitleAltText_893bc7d767")}</p>
          <p className="text-sm">{uiT("messages.bodyTextTextSm_dd4663cc6f")}</p>
          <p className="text-sm text-muted-foreground">{uiT("messages.mutedDescriptionTextSm_258b5dfff1")}</p>
          <p className="text-xs text-muted-foreground">{uiT("messages.tinyLabelTextXs_96b05260cf")}</p>
          <p className="text-sm font-mono text-muted-foreground">{uiT("messages.monoIdentifierTextSm_49119ceec8")}</p>
          <p className="text-2xl font-bold">{uiT("messages.largeStatTextXl_056eb9dda0")}</p>
          <p className="font-mono text-xs">{uiT("messages.logCodeTextFont_92c7b7d0ef")}</p>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  SPACING & RADIUS                                             */}
      {/* ============================================================ */}
      <Section title={uiT("messages.radius_6fe0661c82")}>
        <div className="flex items-end gap-4 flex-wrap">
          {[
            ["sm", "var(--radius-sm)"],
            ["md", "var(--radius-md)"],
            ["lg", "var(--radius-lg)"],
            ["xl", "var(--radius-xl)"],
            ["full", "9999px"],
          ].map(([label, radius]) => (
            <div key={label} className="flex flex-col items-center gap-1">
              <div
                className="h-12 w-12 bg-primary"
                style={{ borderRadius: radius }}
              />
              <span className="text-xs text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  BUTTONS                                                      */}
      {/* ============================================================ */}
      <Section title={uiT("messages.buttons_d452583a74")}>
        <SubSection title={uiT("messages.variants_63d2643b05")}>
          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="default">{uiT("common.default")}</Button>
            <Button variant="secondary">{uiT("messages.secondary_62f2ccfffc")}</Button>
            <Button variant="outline">{uiT("messages.outline_eabbf3abaf")}</Button>
            <Button variant="ghost">{uiT("messages.ghost_df1bc4984a")}</Button>
            <Button variant="destructive">{uiT("common.destructive")}</Button>
            <Button variant="link">{uiT("common.link")}</Button>
          </div>
        </SubSection>

        <SubSection title={uiT("common.sizes")}>
          <div className="flex items-center gap-2 flex-wrap">
            <Button size="xs">{uiT("messages.extraSmall_c7b3e43848")}</Button>
            <Button size="sm">{uiT("messages.small_5263293fc2")}</Button>
            <Button size="default">{uiT("common.default")}</Button>
            <Button size="lg">{uiT("messages.large_ab80540d98")}</Button>
          </div>
        </SubSection>

        <SubSection title={uiT("messages.iconButtons_19cccce848")}>
          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="ghost" size="icon-xs"><Search /></Button>
            <Button variant="ghost" size="icon-sm"><Search /></Button>
            <Button variant="outline" size="icon"><Search /></Button>
            <Button variant="outline" size="icon-lg"><Search /></Button>
          </div>
        </SubSection>

        <SubSection title={uiT("messages.withIcons_1f71f4bc72")}>
          <div className="flex items-center gap-2 flex-wrap">
            <Button><Plus />{" "}{uiT("messages.newIssue_03a81df699")}</Button>
            <Button variant="outline"><Upload />{" "}{uiT("common.upload")}</Button>
            <Button variant="destructive"><Trash2 />{" "}{uiT("common.delete")}</Button>
            <Button size="sm"><Plus />{" "}{uiT("common.add")}</Button>
          </div>
        </SubSection>

        <SubSection title={uiT("messages.states_2f6e9daec8")}>
          <div className="flex items-center gap-2 flex-wrap">
            <Button disabled>{uiT("common.disabled")}</Button>
            <Button variant="outline" disabled>{uiT("messages.disabledOutline_bbf6b43dcd")}</Button>
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  BADGES                                                       */}
      {/* ============================================================ */}
      <Section title={uiT("messages.badges_185d8ef0ae")}>
        <SubSection title={uiT("messages.variants_63d2643b05")}>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="default">{uiT("common.default")}</Badge>
            <Badge variant="secondary">{uiT("messages.secondary_62f2ccfffc")}</Badge>
            <Badge variant="outline">{uiT("messages.outline_eabbf3abaf")}</Badge>
            <Badge variant="destructive">{uiT("common.destructive")}</Badge>
            <Badge variant="ghost">{uiT("messages.ghost_df1bc4984a")}</Badge>
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  STATUS BADGES & ICONS                                        */}
      {/* ============================================================ */}
      <Section title={uiT("messages.statusSystem_4805331bac")}>
        <SubSection title={uiT("messages.statusbadgeAllStatuses_7640ba1e93")}>
          <div className="flex items-center gap-2 flex-wrap">
            {[
              "active", "running", "paused", "idle", "archived", "planned",
              "achieved", "completed", "failed", "timed_out", "succeeded", "error",
              "pending_approval", "backlog", "todo", "in_progress", "in_review", "blocked",
              "done", "terminated", "cancelled", "pending", "revision_requested",
              "approved", "rejected",
            ].map((s) => (
              <StatusBadge key={s} status={s} />
            ))}
          </div>
        </SubSection>

        <SubSection title={uiT("messages.issuestatusbadgeBrandChipGlyph_4f561819fd")}>
          <div className="flex items-center gap-2 flex-wrap">
            {["backlog", "todo", "in_progress", "in_review", "done", "blocked", "cancelled"].map(
              (s) => (
                <IssueStatusBadge key={s} status={s} />
              )
            )}
          </div>
        </SubSection>

        <SubSection title={uiT("messages.monitoringTask_d98f9bc90a")}>
          <StatusIcon status="in_progress" displayStatus="monitoring" showLabel />
          <IssueStatusBadge status="in_progress" displayStatus="monitoring" />
        </SubSection>
        <SubSection title={uiT("messages.idleSlackConversation_ed0009c959")}>
          <StatusIcon status="in_review" externalConversationState="waiting" showLabel />
          <IssueStatusBadge status="in_review" externalConversationState="waiting" />
        </SubSection>
        <SubSection title={uiT("messages.statusiconInteractive_f24d0f6de5")}>
          <div className="flex items-center gap-3 flex-wrap">
            {["backlog", "todo", "in_progress", "in_review", "done", "cancelled", "blocked"].map(
              (s) => (
                <div key={s} className="flex items-center gap-1.5">
                  <StatusIcon status={s} />
                  <span className="text-xs text-muted-foreground">{s}</span>
                </div>
              )
            )}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <StatusIcon status={status} onChange={setStatus} />
            <span className="text-sm">{uiT("messages.clickTheIconTo_3d9abd80f6")}{" "}{status})</span>
          </div>
        </SubSection>

        {/* PAP-411: PriorityIcon showcase gated behind SHOW_TASK_PRIORITY_UI per board decision. */}
        {SHOW_TASK_PRIORITY_UI && (
        <SubSection title={uiT("messages.priorityiconInteractive_7effddf508")}>
          <div className="flex items-center gap-3 flex-wrap">
            {["critical", "high", "medium", "low"].map((p) => (
              <div key={p} className="flex items-center gap-1.5">
                <PriorityIcon priority={p} />
                <span className="text-xs text-muted-foreground">{p}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <PriorityIcon priority={priority} onChange={setPriority} />
            <span className="text-sm">{uiT("messages.clickTheIconTo_0e723f2d3b")}{" "}{priority})</span>
          </div>
        </SubSection>
        )}

        <SubSection title={uiT("messages.agentStatusDots_5c9ee51cc3")}>
          <div className="flex items-center gap-4 flex-wrap">
            {(["running", "active", "paused", "error", "archived"] as const).map((label) => (
              <div key={label} className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className={`inline-flex h-full w-full rounded-full ${agentStatusDot[label] ?? agentStatusDotDefault}`} />
                </span>
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
            ))}
          </div>
        </SubSection>

        <SubSection title={uiT("messages.runInvocationBadges_2b04ef6c49")}>
          <div className="flex items-center gap-2 flex-wrap">
            {[
              ["timer", "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300"],
              ["assignment", "bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300"],
              ["on_demand", "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/50 dark:text-cyan-300"],
              ["automation", "bg-muted text-muted-foreground"],
            ].map(([label, cls]) => (
              <Badge variant="ghost" key={label} className={`px-1.5 text-(length:--text-nano) ${cls}`}>
                {label}
              </Badge>
            ))}
          </div>
        </SubSection>

        <SubSection title={uiT("messages.issuereferencepill_88d5a36ca5")}>
          <p className="text-xs text-muted-foreground">{uiT("messages.usedWhereverATask_a894001f91")}{" "}<code className="font-mono">status</code>{" "}{uiT("messages.toShowTheTarget_6ef0b88afb")}{" "}<code className="font-mono">variant="property"</code>{" "}{uiT("messages.forCompactBadgesWith_9831dbd5a8")}{" "}<code className="font-mono">onRemove</code>{" "}{uiT("messages.forASeparateBlocker_2366c373c9")}{" "}<code className="font-mono">strikethrough</code>{" "}{uiT("messages.forRemovedContexts_608ec71e7f")}</p>
          <div className="flex items-center gap-2 flex-wrap">
            <IssueReferencePill issue={{ id: "demo-1", identifier: "PAP-123", title: "Identifier only — no status yet" }} />
            <IssueReferencePill issue={{ id: "demo-2", identifier: "PAP-456", title: "With in_progress status", status: "in_progress" }} />
            <IssueReferencePill issue={{ id: "demo-3", identifier: "PAP-789", title: "Done status", status: "done" }} />
            <IssueReferencePill issue={{ id: "demo-4", identifier: "PAP-101", title: "Blocked status", status: "blocked" }} />
            <IssueReferencePill onRemove={() => window.alert("Blocker removed")} issue={{ id: "demo-blocker", identifier: "PAP-303", title: "Hover or focus to remove blocker", status: "in_review" }} />
            <IssueReferencePill strikethrough issue={{ id: "demo-5", identifier: "PAP-202", title: "Removed (strikethrough)", status: "todo" }} />
          </div>
        </SubSection>

        <SubSection title={uiT("messages.lockedissuechip_660265fe4d")}>
          <p className="text-xs text-muted-foreground">{uiT("messages.existenceOnlyReferenceTo_0bdd3b4bbf")}{" "}
            <strong>{uiT("messages.noTitleNeverA_8eaf63c612")}</strong>{uiT("messages.fallsBackToPrivate_7c0fdb92ff")}</p>
          <div className="flex items-center gap-2 flex-wrap">
            <LockedIssueChip identifier="PAP-1234" />
            <LockedIssueChip identifier={null} />
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  AGENT CAPSULE                                                */}
      {/* ============================================================ */}
      <Section title={uiT("messages.agentCapsule_4588fb04c3")}>
        <p className="text-sm text-muted-foreground max-w-prose">{uiT("messages.theBrandCapsuleIs_534d63affd")}<code className="font-mono">--agent-Na</code> →{" "}
          <code className="font-mono">--agent-Nb</code>); <code className="font-mono">prefers-reduced-motion</code>{" "}{uiT("messages.skipsTheLiquidRise_f11dad5c7d")}</p>
        <SubSection title={uiT("messages.states_2f6e9daec8")}>
          <div className="flex items-end gap-10">
            <div className="flex flex-col items-center gap-2">
              <AgentCapsule state="slot" />
              <span className="text-xs text-muted-foreground">{uiT("messages.slot_6558838331")}</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <AgentCapsule state="configured" />
              <span className="text-xs text-muted-foreground">{uiT("messages.configured_2015822475")}</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <AgentCapsule state="online" gradient={5} />
              <span className="text-xs text-muted-foreground">{uiT("messages.online_f6fc84c9f2")}</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <AgentCapsule state="online" gradient={5} glow="blue" />
              <span className="text-xs text-muted-foreground">{uiT("messages.onlineBlueGlow_4d1505f281")}</span>
            </div>
          </div>
        </SubSection>
        <SubSection title={uiT("common.sizes")}>
          <div className="flex items-end gap-8">
            <div className="flex flex-col items-center gap-2">
              <AgentCapsule state="online" size="sm" gradient={1} />
              <span className="text-xs text-muted-foreground">{uiT("messages.sm_5af308bec1")}</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <AgentCapsule state="online" size="md" gradient={4} />
              <span className="text-xs text-muted-foreground">{uiT("messages.md_21262a3cb5")}</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <AgentCapsule state="online" size="lg" gradient={8} />
              <span className="text-xs text-muted-foreground">{uiT("messages.lg_0e6ba33f8b")}</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <AgentCapsule state="online" size={{ width: 28, height: 96 }} gradient={6} />
              <span className="text-xs text-muted-foreground">{uiT("messages.customPx_a051fd3454")}</span>
            </div>
          </div>
        </SubSection>
        <SubSection title={uiT("messages.gradients_ab64614fdf")}>
          <div className="flex items-end gap-3 flex-wrap">
            {Array.from({ length: AGENT_GRADIENT_COUNT }, (_, i) => (
              <div key={i} className="flex flex-col items-center gap-1.5">
                <AgentCapsule state="online" size="sm" gradient={i + 1} />
                <span className="text-(length:--text-nano) font-mono text-muted-foreground">{i + 1}</span>
              </div>
            ))}
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  FORM ELEMENTS                                                */}
      {/* ============================================================ */}
      <Section title={uiT("messages.formElements_87340ea44c")}>
        <div className="grid gap-6 md:grid-cols-2">
          <SubSection title={uiT("common.input")}>
            <Input placeholder={uiT("messages.defaultInput_6364c7ae20")} />
            <Input placeholder={uiT("messages.disabledInput_4ba876c7aa")} disabled className="mt-2" />
          </SubSection>

          <SubSection title={uiT("messages.textarea_467065a16a")}>
            <Textarea placeholder={uiT("messages.writeSomething_ff2fd355e9")} />
          </SubSection>

          <SubSection title={uiT("messages.checkboxLabel_cdc3eb5922")}>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Checkbox id="check1" defaultChecked />
                <Label htmlFor="check1">{uiT("messages.checkedItem_81085a7f90")}</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="check2" />
                <Label htmlFor="check2">{uiT("messages.uncheckedItem_0b21710e71")}</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="check3" disabled />
                <Label htmlFor="check3">{uiT("messages.disabledItem_40b3f9be22")}</Label>
              </div>
            </div>
          </SubSection>

          <SubSection title={uiT("messages.inlineEditor_3485cc646e")}>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">{uiT("messages.titleSingleLine_03d397b729")}</p>
                <InlineEditor
                  value={inlineTitle}
                  onSave={setInlineTitle}
                  as="h2"
                  className="text-xl font-bold"
                />
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">{uiT("messages.bodyTextSingleLine_fc872109e5")}</p>
                <InlineEditor
                  value={inlineText}
                  onSave={setInlineText}
                  as="p"
                  className="text-sm"
                />
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">{uiT("messages.descriptionMultilineAutoSizing_5926a0e426")}</p>
                <InlineEditor
                  value={inlineDesc}
                  onSave={setInlineDesc}
                  as="p"
                  className="text-sm text-muted-foreground"
                  placeholder={uiT("common.addADescription")}
                  multiline
                />
              </div>
            </div>
          </SubSection>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  SELECT                                                       */}
      {/* ============================================================ */}
      <Section title={uiT("common.select")}>
        <p className="mb-4 text-sm text-muted-foreground">{uiT("messages.nativeSingleValueDropdowns_4db3d63d84")}</p>
        <div className="grid gap-6 md:grid-cols-2">
          <SubSection title={uiT("messages.defaultSize_5cbce0f880")}>
            <Select value={selectValue} onValueChange={setSelectValue}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={uiT("messages.selectStatus_f4d3c2a2e2")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="backlog">{uiT("common.backlog")}</SelectItem>
                <SelectItem value="todo">{uiT("common.todo")}</SelectItem>
                <SelectItem value="in_progress">{uiT("common.inProgress_b4cc4b")}</SelectItem>
                <SelectItem value="in_review">{uiT("messages.inReview_2677214a92")}</SelectItem>
                <SelectItem value="done">{uiT("common.done")}</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">{uiT("messages.currentValue_00fca59bf9")}{" "}{selectValue}</p>
          </SubSection>
          <SubSection title={uiT("messages.smallTrigger_bf7c66283d")}>
            <Select defaultValue="high">
              <SelectTrigger size="sm" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="critical">{uiT("messages.critical_427dd2969b")}</SelectItem>
                <SelectItem value="high">{uiT("common.high")}</SelectItem>
                <SelectItem value="medium">{uiT("common.medium")}</SelectItem>
                <SelectItem value="low">{uiT("common.low")}</SelectItem>
              </SelectContent>
            </Select>
          </SubSection>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  DROPDOWN MENU                                                */}
      {/* ============================================================ */}
      <Section title={uiT("messages.dropdownMenu_d5c53c6369")}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">{uiT("messages.quickActions_2cc2b6f7f2")}<ChevronDown className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem>
              <Check className="h-4 w-4" />{uiT("messages.markAsDone_62aa4b87cc")}<DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <BookOpen className="h-4 w-4" />{uiT("messages.openDocs_76deaf7d26")}</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem
              checked={menuChecked}
              onCheckedChange={(value) => setMenuChecked(value === true)}
            >{uiT("messages.watchIssue_3e773f12bb")}</DropdownMenuCheckboxItem>
            <DropdownMenuItem variant="destructive">
              <Trash2 className="h-4 w-4" />{uiT("messages.deleteIssue_085be85d20")}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Section>

      {/* ============================================================ */}
      {/*  POPOVER                                                      */}
      {/* ============================================================ */}
      <Section title={uiT("messages.popover_064f6ac1a7")}>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm">{uiT("messages.openPopover_6d22c4c60d")}</Button>
          </PopoverTrigger>
          <PopoverContent className="space-y-2">
            <p className="text-sm font-medium">{uiT("messages.agentHeartbeat_ed550be0a3")}</p>
            <p className="text-xs text-muted-foreground">{uiT("messages.lastRunSucceededS_d3a181a128")}</p>
            <Button size="xs">{uiT("messages.wakeNow_b14d667b45")}</Button>
          </PopoverContent>
        </Popover>
      </Section>

      {/* ============================================================ */}
      {/*  COLLAPSIBLE                                                  */}
      {/* ============================================================ */}
      <Section title={uiT("messages.collapsible_d4a5d5f8fd")}>
        <Collapsible open={collapsibleOpen} onOpenChange={setCollapsibleOpen} className="space-y-2">
          <CollapsibleTrigger asChild>
            <Button variant="outline" size="sm">
              {collapsibleOpen ? uiT("common.hide") : uiT("common.show")}{" "}{uiT("messages.advancedFilters_ed8c87fed0")}</Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="rounded-md border border-border p-3">
            <div className="space-y-2">
              <Label htmlFor="owner-filter">{uiT("common.owner")}</Label>
              <Input id="owner-filter" placeholder={uiT("messages.filterByAgentName_0f60d859d6")} />
            </div>
          </CollapsibleContent>
        </Collapsible>
      </Section>

      {/* ============================================================ */}
      {/*  SHEET                                                        */}
      {/* ============================================================ */}
      <Section title={uiT("messages.sheet_54bf0ebbfb")}>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm">{uiT("messages.openSidePanel_6451992b20")}</Button>
          </SheetTrigger>
          <SheetContent side="right">
            <SheetHeader>
              <SheetTitle>{uiT("messages.issueProperties_851c108249")}</SheetTitle>
              <SheetDescription>{uiT("messages.editMetadataWithoutLeaving_16dc84b366")}</SheetDescription>
            </SheetHeader>
            <div className="space-y-4 px-4">
              <div className="space-y-1">
                <Label htmlFor="sheet-title">{uiT("common.title")}</Label>
                <Input id="sheet-title" defaultValue="Improve onboarding docs" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="sheet-description">{uiT("common.description")}</Label>
                <Textarea id="sheet-description" defaultValue="Capture setup pitfalls and screenshots." />
              </div>
            </div>
            <SheetFooter>
              <Button variant="outline">{uiT("common.cancel")}</Button>
              <Button>{uiT("common.save")}</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </Section>

      {/* ============================================================ */}
      {/*  SCROLL AREA                                                  */}
      {/* ============================================================ */}
      <Section title={uiT("messages.scrollArea_9b26d240ab")}>
        <ScrollArea className="h-36 rounded-md border border-border">
          <div className="space-y-2 p-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="rounded-md border border-border p-2 text-sm">{uiT("messages.heartbeatRun_3cce52638f")}{i + 1}{uiT("messages.completedSuccessfully_40f23c1516")}</div>
            ))}
          </div>
        </ScrollArea>
      </Section>

      {/* ============================================================ */}
      {/*  COMMAND                                                      */}
      {/* ============================================================ */}
      <Section title={uiT("messages.commandCmdk_b42efd2f38")}>
        <div className="rounded-md border border-border">
          <Command>
            <CommandInput placeholder={uiT("messages.typeACommandOr_14d048ecc3")} />
            <CommandList>
              <CommandEmpty>{uiT("common.noResultsFound")}</CommandEmpty>
              <CommandGroup heading="Pages">
                <CommandItem>
                  <LayoutDashboard className="h-4 w-4" />{uiT("common.dashboard")}</CommandItem>
                <CommandItem>
                  <CircleDot className="h-4 w-4" />{uiT("common.issues")}</CommandItem>
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup heading="Actions">
                <CommandItem>
                  <CommandIcon className="h-4 w-4" />{uiT("messages.openCommandPalette_c022b19a38")}</CommandItem>
                <CommandItem>
                  <Plus className="h-4 w-4" />{uiT("messages.createNewIssue_f27a451c16")}</CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  BREADCRUMB                                                   */}
      {/* ============================================================ */}
      <Section title={uiT("common.breadcrumb")}>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#">{uiT("common.projects")}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="#">{uiT("messages.paperclipApp_a2afee2c12")}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{uiT("messages.issueList_b8a227c7fc")}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </Section>

      {/* ============================================================ */}
      {/*  CARDS                                                        */}
      {/* ============================================================ */}
      <Section title={uiT("messages.cards_a52fcbbc33")}>
        <SubSection title={uiT("messages.dashboardAgentRuns_0aaef70331")}>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {["running", "queued", "succeeded", "failed", "timed_out", "cancelled", "interrupted"].map((status) => (
              <AgentRunCard
                key={status}
                companyId="design-guide"
                run={{
                  id: `design-guide-${status}`, agentId: "design-guide-agent", agentName: "CodexCoder",
                  status, adapterType: "codex_local", invocationSource: "on_demand", triggerDetail: "manual",
                  startedAt: null, finishedAt: null, createdAt: "2026-09-11T12:00:00Z", issueId: "design-guide-task",
                }}
                issue={{ identifier: "PAP-559", title: "Recreate this wireframe on pages Paperclip", status: status === "succeeded" ? "done" : "in_progress" }}
              />
            ))}
          </div>
          <p className="text-xs text-muted-foreground">{uiT("messages.theDashboardAndLive_27b8dd399b")}</p>
        </SubSection>
        <SubSection title={uiT("messages.standardCard_e00864532b")}>
          <Card>
            <CardHeader>
              <CardTitle>{uiT("messages.cardTitle_1441a2959a")}</CardTitle>
              <CardDescription>{uiT("messages.cardDescriptionWithSupporting_d94e320eee")}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{uiT("messages.cardContentGoesHere_86e31a710d")}</p>
            </CardContent>
            <CardFooter className="gap-2">
              <Button size="sm">{uiT("common.action")}</Button>
              <Button variant="outline" size="sm">{uiT("common.cancel")}</Button>
            </CardFooter>
          </Card>
        </SubSection>

        <SubSection title={uiT("messages.metricCards_b0916fef0d")}>
          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
            <MetricCard icon={Bot} value={12} label={uiT("messages.activeAgents_86622a8746")} description={uiT("messages.thisWeek_6f7320b6f6")} />
            <MetricCard icon={CircleDot} value={48} label={uiT("messages.openIssues_4e2912a774")} />
            <MetricCard icon={DollarSign} value="$1,234" label={uiT("messages.monthlyCost_7294a203a4")} description={uiT("messages.underBudget_fffd741228")} />
            <MetricCard icon={Zap} value="99.9%" label={uiT("messages.uptime_d63ab47114")} />
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  TABS                                                         */}
      {/* ============================================================ */}
      <Section title={uiT("messages.tabs_8e5ea50989")}>
        <SubSection title={uiT("messages.defaultPillVariant_ec1cb396b0")}>
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">{uiT("common.overview")}</TabsTrigger>
              <TabsTrigger value="runs">{uiT("common.runs")}</TabsTrigger>
              <TabsTrigger value="config">{uiT("common.config")}</TabsTrigger>
              <TabsTrigger value="costs">{uiT("common.costs")}</TabsTrigger>
            </TabsList>
            <TabsContent value="overview">
              <p className="text-sm text-muted-foreground py-4">{uiT("messages.overviewTabContent_b2cef64116")}</p>
            </TabsContent>
            <TabsContent value="runs">
              <p className="text-sm text-muted-foreground py-4">{uiT("messages.runsTabContent_6ca368f49f")}</p>
            </TabsContent>
            <TabsContent value="config">
              <p className="text-sm text-muted-foreground py-4">{uiT("messages.configTabContent_64f6f1ee3e")}</p>
            </TabsContent>
            <TabsContent value="costs">
              <p className="text-sm text-muted-foreground py-4">{uiT("messages.costsTabContent_f1e79d4d0d")}</p>
            </TabsContent>
          </Tabs>
        </SubSection>

        <SubSection title={uiT("messages.lineVariant_aa51396438")}>
          <Tabs defaultValue="summary">
            <TabsList variant="line">
              <TabsTrigger value="summary">{uiT("common.summary")}</TabsTrigger>
              <TabsTrigger value="details">{uiT("common.details")}</TabsTrigger>
              <TabsTrigger value="comments">{uiT("common.comments")}</TabsTrigger>
            </TabsList>
            <TabsContent value="summary">
              <p className="text-sm text-muted-foreground py-4">{uiT("messages.summaryContentWithUnderline_ba0d2125e4")}</p>
            </TabsContent>
            <TabsContent value="details">
              <p className="text-sm text-muted-foreground py-4">{uiT("messages.detailsContent_255afa723e")}</p>
            </TabsContent>
            <TabsContent value="comments">
              <p className="text-sm text-muted-foreground py-4">{uiT("messages.commentsContent_e0def86bb6")}</p>
            </TabsContent>
          </Tabs>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  ENTITY ROWS                                                  */}
      {/* ============================================================ */}
      <Section title={uiT("messages.entityRows_6d199ef514")}>
        <div className="border border-border rounded-md">
          <EntityRow
            leading={
              <>
                <StatusIcon status="in_progress" />
                {/* PAP-411: PriorityIcon hidden behind SHOW_TASK_PRIORITY_UI. */}
                {SHOW_TASK_PRIORITY_UI && <PriorityIcon priority="high" />}
              </>
            }
            identifier="PAP-001"
            title={uiT("messages.implementAuthenticationFlow_8b4c3fedf9")}
            subtitle="Responsible: Agent Alpha"
            trailing={<IssueStatusBadge status="in_progress" />}
            onClick={() => {}}
          />
          <EntityRow
            leading={
              <>
                <StatusIcon status="done" />
                {SHOW_TASK_PRIORITY_UI && <PriorityIcon priority="medium" />}
              </>
            }
            identifier="PAP-002"
            title={uiT("messages.setUpCiCd_bbae449675")}
            subtitle="Completed 2 days ago"
            trailing={<IssueStatusBadge status="done" />}
            onClick={() => {}}
          />
          <EntityRow
            leading={
              <>
                <StatusIcon status="todo" />
                {SHOW_TASK_PRIORITY_UI && <PriorityIcon priority="low" />}
              </>
            }
            identifier="PAP-003"
            title={uiT("messages.writeApiDocumentation_7ffde9f012")}
            trailing={<IssueStatusBadge status="todo" />}
            onClick={() => {}}
          />
          <EntityRow
            leading={
              <>
                <StatusIcon status="blocked" />
                {SHOW_TASK_PRIORITY_UI && <PriorityIcon priority="critical" />}
              </>
            }
            identifier="PAP-004"
            title={uiT("messages.deployToProduction_edc8c3dc0e")}
            subtitle="Blocked by PAP-001"
            trailing={<IssueStatusBadge status="blocked" />}
            selected
          />
        </div>
        <SubSection title={uiT("messages.membershipAction_3ac5eb84ef")}>
          <div className="border border-border rounded-md">
            <EntityRow
              title={uiT("messages.joinedResource_33c4f605af")}
              subtitle="Hover or focus the row to reveal the reserved action slot."
              className="group"
              trailing={
                <MembershipAction
                  state="joined"
                  resourceName="Joined resource"
                  onJoin={() => {}}
                  onLeave={() => {}}
                />
              }
            />
            <EntityRow
              title={uiT("messages.leftResource_cdd43bd9e0")}
              subtitle="Persistent action with dimmed row content."
              className="group text-foreground/55"
              trailing={
                <MembershipAction
                  state="left"
                  resourceName="Left resource"
                  onJoin={() => {}}
                  onLeave={() => {}}
                />
              }
            />
            <EntityRow
              title={uiT("messages.leavingResource_64205cc843")}
              subtitle="Disabled while the optimistic mutation is pending."
              className="group text-foreground/55"
              trailing={
                <MembershipAction
                  state="left"
                  pending
                  pendingState="left"
                  resourceName="Leaving resource"
                  onJoin={() => {}}
                  onLeave={() => {}}
                />
              }
            />
            <EntityRow
              title={uiT("messages.joiningResource_6dcaccef0d")}
              subtitle="The target state is visible immediately while the server confirms."
              className="group"
              trailing={
                <MembershipAction
                  state="joined"
                  pending
                  pendingState="joined"
                  resourceName="Joining resource"
                  onJoin={() => {}}
                  onLeave={() => {}}
                />
              }
            />
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  FILTER BAR                                                   */}
      {/* ============================================================ */}
      <Section title={uiT("messages.filterBar_75d3ce3739")}>
        <FilterBar
          filters={filters}
          onRemove={(key) => setFilters((f) => f.filter((x) => x.key !== key))}
          onClear={() => setFilters([])}
        />
        {filters.length === 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setFilters([
                { key: "status", label: "Status", value: "Active" },
                // PAP-411: priority filter demo row suppressed while SHOW_TASK_PRIORITY_UI is off.
                ...(SHOW_TASK_PRIORITY_UI
                  ? [{ key: "priority", label: "Priority", value: "High" } as FilterValue]
                  : []),
              ])
            }
          >{uiT("common.resetFilters")}</Button>
        )}
      </Section>

      {/* ============================================================ */}
      {/*  AVATARS                                                      */}
      {/* ============================================================ */}
      <Section title={uiT("messages.avatars_fedfdc14d4")}>
        <SubSection title={uiT("common.sizes")}>
          <div className="flex items-center gap-3">
            <Avatar size="sm"><AvatarFallback>{uiT("messages.sm_6ff9250a73")}</AvatarFallback></Avatar>
            <Avatar><AvatarFallback>{uiT("messages.df_4a3161bbf0")}</AvatarFallback></Avatar>
            <Avatar size="lg"><AvatarFallback>{uiT("messages.lg_b870b78097")}</AvatarFallback></Avatar>
          </div>
        </SubSection>

        <SubSection title={uiT("common.group")}>
          <AvatarGroup>
            <Avatar><AvatarFallback>A1</AvatarFallback></Avatar>
            <Avatar><AvatarFallback>A2</AvatarFallback></Avatar>
            <Avatar><AvatarFallback>A3</AvatarFallback></Avatar>
            <AvatarGroupCount>+5</AvatarGroupCount>
          </AvatarGroup>
        </SubSection>
      </Section>

      <Section title={uiT("messages.appLogos_b9810433a0")}>
        <SubSection title={uiT("messages.officialMarksAndRuntime_ebbfad89e3")}>
          <div className="flex items-center gap-3">
            <AppLogo
              name="Notion"
              logoUrl="/brands/apps/notion.svg"
              darkLogoUrl="/brands/apps/notion-dark.svg"
              size={36}
            />
            <AppLogo name="Jira" logoUrl="/brands/apps/jira.svg" darkLogoUrl="/brands/apps/jira-dark.svg" size={44} />
            <AppLogo name="Fallback" logoUrl="/brands/apps/does-not-exist.svg" size={36} />
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  IDENTITY                                                     */}
      {/* ============================================================ */}
      <Section title={uiT("messages.agentPersonas_0f26abe613")}>
        <SubSection title={uiT("messages.stablePaletteIdentities_973eab1bea")}>
          <div className="flex flex-wrap gap-3">{AGENT_PALETTE_IDS.map(palette => <AgentAvatar key={palette} appearance={appearanceForPalette(palette)} size={48} label={palette} />)}</div>
        </SubSection>
        <SubSection title={uiT("messages.onboardingAndLiveCharacter_af25f8ad22")}>
          <p className="text-sm text-muted-foreground">{uiT("messages.placeOneLiveCharacter_43bf80fcab")}</p>
          <div className="flex gap-4"><AgentCharacter muted state="sleepy" motion="still" size={128} /><AgentCharacter size={128} /></div>
        </SubSection>
      </Section>
      <Section title={uiT("messages.humanIdentity_c421cb464d")}>
        <SubSection title={uiT("common.sizes")}>
          <div className="flex items-center gap-6">
            <Identity name="Alex Morgan" size="sm" />
            <Identity name="Alex Morgan" />
            <Identity name="Alex Morgan" size="lg" />
          </div>
        </SubSection>

        <SubSection title={uiT("messages.initialsDerivation_9cec7db78e")}>
          <div className="flex flex-col gap-2">
            <Identity name="Casey Jordan" size="sm" />
            <Identity name="Alpha" size="sm" />
            <Identity name="Quinn Lee" size="sm" />
          </div>
        </SubSection>

        <SubSection title={uiT("messages.customInitials_dba050820f")}>
          <Identity name="Backend Service" initials="BS" size="sm" />
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  TOOLTIPS                                                     */}
      {/* ============================================================ */}
      <Section title={uiT("messages.tooltips_1cfb0bd9a2")}>
        <div className="flex items-center gap-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm">{uiT("messages.hoverMe_1d8fb154c6")}</Button>
            </TooltipTrigger>
            <TooltipContent>{uiT("messages.thisIsATooltip_cf6a28c0c4")}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon-sm"><Settings /></Button>
            </TooltipTrigger>
            <TooltipContent>{uiT("common.settings")}</TooltipContent>
          </Tooltip>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  DIALOG                                                       */}
      {/* ============================================================ */}
      <Section title={uiT("messages.dialog_69b51517d0")}>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">{uiT("messages.openDialog_7482430eea")}</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{uiT("messages.dialogTitle_f40917a700")}</DialogTitle>
              <DialogDescription>{uiT("messages.thisIsASample_146d0c0db9")}</DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <div>
                <Label>{uiT("common.name")}</Label>
                <Input placeholder={uiT("messages.enterAName_c13b0e0858")} className="mt-1.5" />
              </div>
              <div>
                <Label>{uiT("common.description")}</Label>
                <Textarea placeholder={uiT("messages.describe_682fdb6b17")} className="mt-1.5" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline">{uiT("common.cancel")}</Button>
              <Button>{uiT("common.save")}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Section>

      {/* ============================================================ */}
      {/*  EMPTY STATE                                                  */}
      {/* ============================================================ */}
      <Section title={uiT("messages.emptyState_1a9692274d")}>
        <div className="border border-border rounded-md">
          <EmptyState
            icon={Inbox}
            message={uiT("messages.noItemsToShow_93e06ed50f")}
            action={uiT("messages.createItem_79d3f1d08f")}
            onAction={() => {}}
          />
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  PROGRESS BARS                                                */}
      {/* ============================================================ */}
      <Section title={uiT("messages.progressBarsBudget_2faeb28ccc")}>
        <div className="space-y-3">
          {[
            { label: "Under budget (40%)", pct: 40, color: "bg-green-400" },
            { label: "Warning (75%)", pct: 75, color: "bg-yellow-400" },
            { label: "Over budget (95%)", pct: 95, color: "bg-red-400" },
          ].map(({ label, pct, color }) => (
            <div key={label} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">{label}</span>
                <span className="text-xs font-mono">{pct}%</span>
              </div>
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-(--tp-width-background-color) duration-150 ${color}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  LOG VIEWER                                                   */}
      {/* ============================================================ */}
      <Section title={uiT("messages.logViewer_b26528cf21")}>
        <div className="bg-neutral-950 rounded-lg p-3 font-mono text-xs max-h-80 overflow-y-auto">
          <div className="text-foreground">{uiT("messages.infoAgentStartedSuccessfully_3b0f8d84eb")}</div>
          <div className="text-foreground">{uiT("messages.infoProcessingTaskPap_cfbefff283")}</div>
          <div className="text-yellow-400">{uiT("messages.warnRateLimitApproaching_9d4a7c6e8e")}</div>
          <div className="text-foreground">{uiT("messages.infoTaskPapCompleted_f403504d79")}</div>
          <div className="text-red-400">{uiT("messages.errorConnectionTimeoutTo_65dcd74cdd")}</div>
          <div className="text-blue-300">{uiT("messages.sysRetryingConnectionIn_8244aca8e4")}</div>
          <div className="text-foreground">{uiT("messages.infoReconnectedSuccessfully_ed2eba0bcc")}</div>
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-blue-400 animate-pulse" />
              <span className="inline-flex h-full w-full rounded-full bg-blue-500" />
            </span>
            <span className="text-blue-600 dark:text-blue-400">{uiT("common.live")}</span>
          </div>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  PROPERTY ROW PATTERN                                         */}
      {/* ============================================================ */}
      <Section title={uiT("messages.propertyRowPattern_f7883e78ba")}>
        <div className="border border-border rounded-md p-4 space-y-1 max-w-sm">
          <div className="flex items-center justify-between py-1.5">
            <span className="text-xs text-muted-foreground">{uiT("common.status")}</span>
            <StatusBadge status="active" />
          </div>
          {/* PAP-411: priority metadata row hidden behind SHOW_TASK_PRIORITY_UI. */}
          {SHOW_TASK_PRIORITY_UI && (
            <div className="flex items-center justify-between py-1.5">
              <span className="text-xs text-muted-foreground">{uiT("common.priority")}</span>
              <PriorityIcon priority="high" />
            </div>
          )}
          <div className="flex items-center justify-between py-1.5">
            <span className="text-xs text-muted-foreground">{uiT("common.responsible")}</span>
            <div className="flex items-center gap-1.5">
              <Avatar size="sm"><AvatarFallback>A</AvatarFallback></Avatar>
              <span className="text-xs">{uiT("messages.agentAlpha_d47b013c22")}</span>
            </div>
          </div>
          <div className="flex items-center justify-between py-1.5">
            <span className="text-xs text-muted-foreground">{uiT("common.created")}</span>
            <span className="text-xs">{uiT("messages.jan_618176e8e3")}</span>
          </div>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  NAVIGATION PATTERNS                                          */}
      {/* ============================================================ */}
      <Section title={uiT("messages.navigationPatterns_423846c4e3")}>
        <SubSection title={uiT("messages.independentMcpConnections_21832da26e")}>
          <p className="text-sm text-muted-foreground">{uiT("messages.zapierArcadeComposioAnd_85739bb6bd")}</p>
          <RemoteMcpDesignExample />
        </SubSection>
        <SubSection title={uiT("messages.setupWizard_dfcce1df76")}>
          <p className="text-sm text-muted-foreground">{uiT("messages.sharedByConnectionSetup_5dd973e161")}</p>
          <div className="max-w-sm space-y-6">
            <SetupWizardNavigation inline labels={["Choose trigger", "Configure", "Review"]} step={wizardStep} availableStep={2} onSelect={setWizardStep} />
            <SetupWizardFooter onSaveExit={() => setWizardStep(0)}><Button onClick={() => setWizardStep((wizardStep + 1) % 3)}>{uiT("common.continue")}</Button></SetupWizardFooter>
          </div>
        </SubSection>
        <SubSection title={uiT("messages.agentChatPicker_25f7f29058")}>
          <AgentChatPickerExample />
          <SubSection title={uiT("messages.agentConversationSidebar_5ffbcd6491")}>
            <div className="flex flex-wrap gap-4">
              <div className="h-96 w-60"><AgentConversationSidebar agents={[]} onSelect={() => {}} onBrowse={() => {}} /></div>
              <div className="h-96 w-60"><AgentConversationSidebar agents={[]} loading /></div>
              <div className="h-96 w-60"><AgentConversationSidebar agents={[]} error={new Error("Unavailable")} onRetry={() => {}} /></div>
            </div>
          </SubSection>
        </SubSection>
        <SubSection title={uiT("messages.sidebarNavItems_51d712dbf5")}>
          <p className="text-sm text-muted-foreground">{uiT("messages.layoutAcceptsSidebarsectionsTo_8a74107ff8")}</p>
          <Card className="block w-60 p-3 space-y-0.5">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium bg-accent text-accent-foreground">
              <LayoutDashboard className="h-4 w-4" />{uiT("common.dashboard")}</div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground cursor-pointer">
              <CircleDot className="h-4 w-4" />{uiT("common.issues")}<Badge variant="ghost" className="ml-auto bg-primary text-primary-foreground px-1.5">
                12
              </Badge>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground cursor-pointer">
              <Bot className="h-4 w-4" />{uiT("common.agents")}</div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground cursor-pointer">
              <Hexagon className="h-4 w-4" />{uiT("common.projects")}</div>
          </Card>
        </SubSection>

        <SubSection title={uiT("messages.viewToggle_3f2f0df8a6")}>
          <div className="flex items-center border border-border rounded-md w-fit">
            <button className="px-3 py-1.5 text-xs font-medium bg-accent text-foreground rounded-l-md">
              <ListTodo className="h-3.5 w-3.5 inline mr-1" />{uiT("common.list")}</button>
            <button className="px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-accent/50 rounded-r-md">
              <Target className="h-3.5 w-3.5 inline mr-1" />{uiT("messages.org_b1ee7e9705")}</button>
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  GROUPED LIST (Issues pattern)                                */}
      {/* ============================================================ */}
      <Section title={uiT("messages.groupedListIssuesPattern_b43e0a874c")}>
        <div>
          <div className="flex items-center gap-2 px-4 py-2 bg-muted/50 rounded-t-md">
            <StatusIcon status="in_progress" />
            <span className="text-sm font-medium">{uiT("common.inProgress_b4cc4b")}</span>
            <span className="text-xs text-muted-foreground ml-1">2</span>
          </div>
          <div className="border border-border rounded-b-md">
            {/* PAP-411: leading PriorityIcon hidden behind SHOW_TASK_PRIORITY_UI. */}
            <EntityRow
              leading={SHOW_TASK_PRIORITY_UI ? <PriorityIcon priority="high" /> : undefined}
              identifier="PAP-101"
              title={uiT("messages.buildAgentHeartbeatSystem_d355e8ac90")}
              onClick={() => {}}
            />
            <EntityRow
              leading={SHOW_TASK_PRIORITY_UI ? <PriorityIcon priority="medium" /> : undefined}
              identifier="PAP-102"
              title={uiT("messages.addCostTrackingDashboard_abd57cbb8d")}
              onClick={() => {}}
            />
          </div>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  COMMENT THREAD PATTERN                                       */}
      {/* ============================================================ */}
      <Section title={uiT("messages.commentThreadPattern_9e84ba5b99")}>
        <div className="space-y-3 max-w-2xl">
          <h3 className="text-sm font-semibold">{uiT("messages.comments_88e500512f")}</h3>
          <div className="space-y-3">
            <div className="rounded-md border border-border p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-muted-foreground">{uiT("common.agent")}</span>
                <span className="text-xs text-muted-foreground">{uiT("messages.jan_618176e8e3")}</span>
              </div>
              <p className="text-sm">{uiT("messages.startedWorkingOnThe_6a5b34f345")}</p>
            </div>
            <div className="rounded-md border border-border p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-muted-foreground">{uiT("common.human")}</span>
                <span className="text-xs text-muted-foreground">{uiT("messages.jan_68db3dbe2b")}</span>
              </div>
              <p className="text-sm">{uiT("messages.apiKeysHaveBeen_ad6210e97b")}</p>
            </div>
          </div>
          <div className="space-y-2">
            <Textarea placeholder={uiT("messages.leaveAComment_4dff58ab68")} rows={3} />
            <Button size="sm">{uiT("common.comment")}</Button>
          </div>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  COST TABLE PATTERN                                           */}
      {/* ============================================================ */}
      <Section title={uiT("messages.costTablePattern_48212c4311")}>
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-xs">
            <thead className="border-b border-border bg-accent/20">
              <tr>
                <th className="text-left px-3 py-2 font-medium text-muted-foreground">{uiT("common.model")}</th>
                <th className="text-left px-3 py-2 font-medium text-muted-foreground">{uiT("common.tokens")}</th>
                <th className="text-left px-3 py-2 font-medium text-muted-foreground">{uiT("common.cost")}</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border">
                <td className="px-3 py-2">{uiT("messages.claudeSonnet_8cb50e5cf1")}</td>
                <td className="px-3 py-2 font-mono">1.2M</td>
                <td className="px-3 py-2 font-mono">$18.00</td>
              </tr>
              <tr className="border-b border-border">
                <td className="px-3 py-2">{uiT("messages.claudeHaiku_e7f937c50f")}</td>
                <td className="px-3 py-2 font-mono">500k</td>
                <td className="px-3 py-2 font-mono">$1.25</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-medium">{uiT("common.total")}</td>
                <td className="px-3 py-2 font-mono">1.7M</td>
                <td className="px-3 py-2 font-mono font-medium">$19.25</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  SKELETONS                                                    */}
      {/* ============================================================ */}
      <Section title={uiT("messages.skeletons_f6fb698c60")}>
        <SubSection title={uiT("messages.individual_010dd7b94f")}>
          <div className="space-y-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-8 w-full max-w-sm" />
            <Skeleton className="h-20 w-full" />
          </div>
        </SubSection>

        <SubSection title={uiT("messages.pageSkeletonList_39ecd32d55")}>
          <div className="border border-border rounded-md p-4">
            <PageSkeleton variant="list" />
          </div>
        </SubSection>

        <SubSection title={uiT("messages.pageSkeletonDetail_0a8ae9fd12")}>
          <div className="border border-border rounded-md p-4">
            <PageSkeleton variant="detail" />
          </div>
        </SubSection>
        <SubSection title={uiT("messages.taskConversationLoading_94ab815308")}>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="relative h-96 overflow-hidden rounded-md border border-border">
              <TaskChatLoadingShell mobile={false} streamlined coordinator={false} />
            </div>
            <div className="coordinator-workspace relative h-96 overflow-hidden rounded-md border border-border">
              <TaskChatLoadingShell mobile streamlined coordinator />
            </div>
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  SEPARATOR                                                    */}
      {/* ============================================================ */}
      <Section title={uiT("messages.separator_be237eda7f")}>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">{uiT("messages.horizontal_0abba441f1")}</p>
          <Separator />
          <div className="flex items-center gap-4 h-8">
            <span className="text-sm">{uiT("messages.left_58eb9032e3")}</span>
            <Separator orientation="vertical" />
            <span className="text-sm">{uiT("messages.right_883361d5d6")}</span>
          </div>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  ICON REFERENCE                                               */}
      {/* ============================================================ */}
      {/*  TEAM CATALOG                                                 */}
      {/* ============================================================ */}
      <Section title={uiT("messages.teamCatalog_d2fa1c21f5")}>
        <p className="text-sm text-muted-foreground">{uiT("messages.componentsFromTheTeam_52a75d1043")}<code className="font-mono text-xs">/teams-catalog</code>{uiT("messages.fixturesAreSharedWith_6f383b3e7a")}</p>

        <SubSection title={uiT("messages.teamrowBrowseList_ae39d7cf2e")}>
          <div className="w-(--sz-28rem) rounded-md border border-border">
            <div className="px-3 py-2 text-(length:--text-micro) font-semibold uppercase tracking-wide text-muted-foreground">{uiT("messages.bundled_f2ee24d4b8")}</div>
            <TeamRow team={sampleTeam} selected onSelect={() => {}} />
            <div className="px-3 py-2 text-(length:--text-micro) font-semibold uppercase tracking-wide text-muted-foreground">{uiT("messages.optional_934c00b04e")}</div>
            <TeamRow team={optionalTeam} selected={false} onSelect={() => {}} />
            <div className="px-3 py-2 text-(length:--text-micro) font-semibold uppercase tracking-wide text-muted-foreground">{uiT("messages.installed_a893f42295")}</div>
            <TeamRow team={sampleTeam} selected={false} onSelect={() => {}} installed={outOfDateInstalledState} />
            <TeamRow team={warnTeam} selected={false} onSelect={() => {}} installed={currentInstalledState} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{uiT("messages.installedTeamsCollapseUnder_3b6c7e1029")}{" "}<code className="font-mono">INSTALLED · N</code>{uiT("messages.anOutOfDate_478a3388b0")}{" "}<code className="font-mono">originHash</code>{" "}{uiT("messages.catalog_c88ce2498a")}{" "}<code className="font-mono">contentHash</code>{uiT("messages.showsTheAmber_12619349f9")}{" "}<code className="font-mono">↑</code>{" "}{uiT("messages.badgePap_f211f5840a")}</p>
        </SubSection>

        <SubSection title={uiT("messages.teamcardOnboardingGrid_74466b3f53")}>
          <p className="text-xs text-muted-foreground">{uiT("messages.squareTileForThe_764802d694")}{" "}
            <code className="font-mono">ring-2 ring-ring</code>{uiT("messages.drivesThe_9441a41f21")}{" "}
            <code className="font-mono">useInstallTeamCatalogEntry</code>{" "}{uiT("messages.simplifiedFlow_5d1f6cdec6")}</p>
          <TeamCardShowcase />
        </SubSection>

        <SubSection title={uiT("messages.teamhierarchypreview_49f0bc9751")}>
          <div className="max-w-md">
            <TeamHierarchyPreview team={sampleTeam} />
          </div>
        </SubSection>

        <SubSection title={uiT("messages.requiredskillslist_eebc853548")}>
          <div className="max-w-xl">
            <RequiredSkillsList skills={sampleTeam.requiredSkills} />
          </div>
        </SubSection>

        <SubSection title={uiT("messages.envinputslist_e0e1d2ba12")}>
          <div className="max-w-xl">
            <EnvInputsList inputs={sampleTeam.envInputs} />
          </div>
        </SubSection>

        <SubSection title={uiT("messages.externalsourceslist_f3b51cdfc2")}>
          <div className="max-w-xl">
            <ExternalSourcesList sources={sampleTeam.sourceRefs} />
          </div>
        </SubSection>

        <SubSection title={uiT("messages.sourcePolicyStepStepsourcepolicy_3c591dbb92")}>
          <div className="max-w-xl rounded-md border border-border p-4">
            <StepSourcePolicy
              team={warnTeam}
              allowExternalSources={allowExternal}
              allowUnpinnedOptionalSources={allowUnpinned}
              allowLocalPathSources={allowLocalPath}
              onChange={(key, value) => {
                if (key === "external") setAllowExternal(value);
                if (key === "unpinned") setAllowUnpinned(value);
                if (key === "localPath") setAllowLocalPath(value);
              }}
            />
          </div>
        </SubSection>

        <SubSection title={uiT("messages.skillPlanStepStepskillplan_29edcbc5c3")}>
          <div className="max-w-xl rounded-md border border-border p-4">
            <StepSkillPlan team={sampleTeam} preparations={sampleSkillPreparations} />
          </div>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      <Section title={uiT("messages.commonIconsLucide_fcdd09a500")}>
        <div className="grid grid-cols-4 md:grid-cols-6 gap-4">
          {[
            ["Inbox", Inbox],
            ["ListTodo", ListTodo],
            ["CircleDot", CircleDot],
            ["Hexagon", Hexagon],
            ["Target", Target],
            ["LayoutDashboard", LayoutDashboard],
            ["Bot", Bot],
            ["DollarSign", DollarSign],
            ["History", History],
            ["Search", Search],
            ["Plus", Plus],
            ["Trash2", Trash2],
            ["Settings", Settings],
            ["User", User],
            ["Mail", Mail],
            ["Upload", Upload],
            ["Zap", Zap],
          ].map(([name, Icon]) => {
            const LucideIcon = Icon as React.FC<{ className?: string }>;
            return (
              <div key={name as string} className="flex flex-col items-center gap-1.5 p-2">
                <LucideIcon className="h-4 w-4 text-muted-foreground" />
                <span className="text-(length:--text-nano) text-muted-foreground font-mono">{name as string}</span>
              </div>
            );
          })}
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  KEYBOARD SHORTCUTS                                           */}
      {/* ============================================================ */}
      <Section title={uiT("messages.keyboardShortcuts_59cdaa26dd")}>
        <div className="border border-border rounded-md divide-y divide-border text-sm">
          {[
            ["Cmd+K / Ctrl+K", "Open Command Palette"],
            ["C", "New Issue (outside inputs)"],
            ["[", "Toggle Sidebar"],
            ["]", "Toggle Properties Panel"],

            ["Enter / Shift+Enter", "Submit task message / add a new line (Command/Ctrl+Enter is available in Experimental settings)"],
          ].map(([key, desc]) => (
            <div key={key} className="flex items-center justify-between px-4 py-2">
              <span className="text-muted-foreground">{desc}</span>
              <kbd className="px-2 py-0.5 text-xs font-mono bg-muted rounded border border-border">
                {key}
              </kbd>
            </div>
          ))}
        </div>
      </Section>

      <Section title={uiT("messages.issueOutputSurface_3ae7b4b1d3")}>
        <SubSection title={uiT("messages.multipleOutputsPrimaryVideo_0cf1290bdf")}>
          <IssueOutputSection workProducts={DESIGN_GUIDE_OUTPUTS} />
        </SubSection>
        <SubSection title={uiT("messages.degradedOutputInvalidFailed_21e5399254")}>
          <IssueOutputSection workProducts={DESIGN_GUIDE_DEGRADED_OUTPUTS} />
        </SubSection>
        <SubSection title={uiT("messages.emptyState_b725568f17")}>
          <p className="text-xs text-muted-foreground">{uiT("messages.whenAnIssueHas_384376dced")}</p>
        </SubSection>
      </Section>

      {/* ============================================================ */}
      {/*  TOOLS & ACCESS (PAP-10389)                                   */}
      {/* ============================================================ */}
      <Section title={uiT("messages.toolsAccess_168341ff22")}>
        <SubSection title={uiT("messages.enforcementbannerDefaultDeniedDetected_4957fe676d")}>
          <div className="space-y-3">
            <EnforcementBanner companyId="" forceVariant="default" recentDenialCount={0} />
            <EnforcementBanner companyId="" forceVariant="denied-detected" recentDenialCount={3} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{uiT("messages.persistentAtTheTop_2fc7ba3045")}{" "}<code>denied-detected</code>{" "}{uiT("messages.whenGovernedToolCalls_a3295a61d9")}</p>
        </SubSection>

        <SubSection title={uiT("messages.enforcementbannerPresentationalTonesInfo_ecfa53bbd5")}>
          <div className="space-y-3">
            <EnforcementBanner
              tone="info"
              title={uiT("messages.effectiveAccessServerResolved_62affc02b3")}
              body="This is exactly what the tool gateway will accept. Profile and policy edits reflect within ~5s; the prompt cannot expand it."
            />
            <EnforcementBanner
              tone="warning"
              title={uiT("messages.localStdioIsLocal_ec72dcff65")}
              body="A local-stdio slot runs with the orchestrator's privileges. Only bind trusted commands; quarantine anything you would not run yourself."
            />
            <EnforcementBanner
              tone="error"
              title={uiT("messages.runtimeFailedClosed_182c306e62")}
              body="The supervisor is restarting (attempt 2/3). The gateway returns runtime-error and the agent does not see partial output."
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{uiT("messages.staticGovernanceCopyWith_d373da6ee9")}{" "}<code>title</code>/<code>body</code>{" "}{uiT("messages.andAnOptional_2cb9f9d5ef")}{" "}
            <code>icon</code>.
          </p>
        </SubSection>

        <SubSection title={uiT("messages.actionApprovalCardPending_f3f8dba90e")}>
          <div className="grid gap-4 lg:grid-cols-2">
            <ActionCard
              toolName="slack.post_message"
              risk="medium"
              isWrite
              binding={{
                application: "Slack",
                manifestVersion: "2.4.1",
                connection: "https://slack.com/api · acme-workspace",
                catalogSha256: "sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
                payloadSha256: "sha256:2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae",
              }}
              input={{ channel: "#launch", text: "Deploy v2 is live 🎉", unfurl_links: false }}
              reason="This tool can write to your workspace, so a human signs off before the agent posts."
              policyNumber={7}
              expiresInLabel="expires in 23h 51m"
            />
            <ActionCard
              variant="stale"
              toolName="slack.post_message"
              risk="medium"
              isWrite
              binding={{
                application: "Slack",
                manifestVersion: "2.4.1",
                connection: "https://slack.com/api · acme-workspace",
                catalogSha256: "sha256:7d793037a0760186574b0282f2f435e7a4b1b2b0b822cd15d6c15b0f00a0e3f1",
                previousCatalogSha256: "sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
                payloadSha256: "sha256:2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae",
              }}
              input={{ channel: "#launch", text: "Deploy v2 is live 🎉", unfurl_links: false }}
              reason="This tool can write to your workspace, so a human signs off before the agent posts."
              policyNumber={7}
              expiresInLabel="expires in 18h 02m"
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{uiT("messages.signedPayloadShaExpiry_61178a8269")}{" "}
            <code>stale</code>{" "}{uiT("messages.variantTintsTheBorder_7be742c843")}{" "}<code>Approve</code>{" "}{uiT("messages.disabledUntilTheRequest_e7b48ce9ef")}</p>
        </SubSection>

        <SubSection title={uiT("messages.actionApprovalCardMobile_22124d879b")}>
          <div className="w-(--sz-390px) max-w-full rounded-xl border border-border bg-background p-3">
            <ActionCardMobile
              toolName="slack.post_message"
              risk="medium"
              isWrite
              binding={{
                application: "Slack",
                manifestVersion: "2.4.1",
                connection: "https://slack.com/api · acme-workspace",
                catalogSha256: "sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
                payloadSha256: "sha256:2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae",
              }}
              input={{ channel: "#launch", text: "Deploy v2 is live 🎉" }}
              reason="This tool can write to your workspace, so a human signs off before the agent posts."
              policyNumber={7}
              expiresInLabel="expires in 23h 51m"
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{uiT("messages.identicalContentTheThree_da7d03d050")}</p>
        </SubSection>

        <SubSection title={uiT("messages.bindingstableReusedInThe_412f4ae6c2")}>
          <BindingsTable
            rows={[
              { label: "Application", value: "Slack · manifest v2.4.1" },
              { label: "Connection", value: "https://slack.com/api · acme-workspace", mono: true },
              { label: "Catalog", value: "sha256:9f86d081…f00a08", mono: true },
              { label: "Payload", value: "sha256:2c26b46b…66e7ae", mono: true },
            ]}
          />
          <p className="mt-2 text-xs text-muted-foreground">{uiT("messages.twoColumnKeyValue_9ec5116731")}{" "}<code>ActionCard</code>{" "}{uiT("messages.andIsReusedStandalone_e36d397917")}</p>
        </SubSection>

        <SubSection title={uiT("messages.toolAccessStatusKeys_6c64d2c42b")}>
          <div className="flex flex-wrap items-center gap-2">
            {[
              "allowed", "denied", "block", "require-approval", "redacted", "rate-limit",
              "deferred", "hidden", "quarantined", "healthy", "degraded", "runtime-error", "unchecked",
            ].map((s) => (
              <StatusBadge key={s} status={s} />
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{uiT("messages.policyDecisionsConnectionRuntime_85d9e724d8")}{" "}
            <code>StatusBadge</code>{" "}{uiT("messages.keysDefinedIn_e8c920628b")}{" "}<code>lib/status-colors</code>.
          </p>
        </SubSection>

        <SubSection title={uiT("messages.emptystateCanonicalWithDescription_b3132a7efc")}>
          <EmptyState
            icon={Inbox}
            message={uiT("messages.noConnectionsYet_8697571e96")}
            description={uiT("messages.addAConnectionTo_99930f064a")}
            action={uiT("messages.newConnection_729bceeec8")}
            onAction={() => {}}
          />
        </SubSection>
      </Section>

      <Section title={uiT("messages.githubSkillSources_9be59f8271")}>
        <p className="text-sm text-muted-foreground">{uiT("messages.theSharedFiletreeExplorer_99e8076f78")}</p>
        <SkillSourceTreeShowcase />
        <SkillBinaryFile file={{ skillId: "example", path: "assets/example.bin", kind: "asset", content: "AAECAw==", encoding: "base64", language: null, markdown: false, editable: false }} />
      </Section>

      <Section title={uiT("messages.sourceRepositories_e0eeae29ab")}>
        <SubSection title={uiT("messages.emptyAndDisconnected_bbc2c7c558")}>
          <RepositoryEditor selected={[]} onChange={() => {}} state="disconnected" onConnect={() => {}} onRetry={() => {}} />
        </SubSection>
        <SubSection title={uiT("messages.selectedAndSearchable_8cc1dc4e70")}>
          <RepositoryEditor selected={[{ id: "1", fullName: "paperclipai/paperclip", url: "https://github.com/paperclipai/paperclip", connections: ["Your GitHub"] }]}
            available={[{ id: "2", fullName: "paperclipai/docs", url: "https://github.com/paperclipai/docs", connections: ["Company GitHub"] }]}
            onChange={() => {}} onConnect={() => {}} onRetry={() => {}} />
        </SubSection>
        <p className="text-sm text-muted-foreground">{uiT("messages.loadingErrorsEmptySearch_32c000752b")}</p>
      </Section>

      <Section title={uiT("messages.environmentVariablesEditor_069e0a9758")}>
        <p className="text-sm text-muted-foreground">{uiT("messages.reusableEnvVarEditor_dd3b335b13")}{" "}<span className="font-mono">{uiT("messages.productEnvironmentVariablesEditor_732eaa27f3")}</span>{" "}{uiT("messages.storiesForAllStates_927481cf05")}</p>
        <EnvironmentVariablesEditorShowcase />
      </Section>

      <Section title={uiT("messages.tasksCreatedFromA_74fdf58160")}>
        <SubSection title={uiT("messages.subtasksAndCreatedWork_7ba2ef0819")}>
          <div className="max-w-xl">
            <TaskDetailTasksPanel
              subtasks={[DESIGN_GUIDE_TASK]}
              createdTasks={[
                { ...DESIGN_GUIDE_TASK, projectId: "design-board", project: { id: "design-board", name: "Board UI" } as Issue["project"] },
                { ...DESIGN_GUIDE_TASK, id: "design-followup", identifier: "PAP-428", title: "Write release notes", status: "todo", projectId: null },
              ]}
              projects={[]}
            />
          </div>
        </SubSection>
        <SubSection title={uiT("messages.emptyLoadingAndFailed_a89ee7969a")}>
          <TaskDetailTasksPanel subtasks={[]} createdTasks={[]} projects={[]} />
          <TaskDetailTasksPanel subtasks={[]} createdTasks={[]} projects={[]} isLoading />
          <TaskDetailTasksPanel subtasks={[]} createdTasks={[]} projects={[]} hasError onRetry={() => {}} />
        </SubSection>
      </Section>

      <Section title={uiT("messages.dispositionRecoveryNotice_f5531c48a8")}>
        <SubSection title={uiT("messages.needsAttentionWithInspectable_52fc3c071e")}>
          <DispositionRecoveryNotice snapshot={{ kind: "disposition_repair_escalated", actionId: "design-recovery", attemptCount: 2, maxAttempts: 2, reason: "unchanged_source_state_exhausted", assigneeAgentId: null }} defaultExpanded />
        </SubSection>
        <p className="text-sm text-muted-foreground">{uiT("messages.storybookSRecoveryNotice_858d3253af")}</p>
      </Section>

      <Section title={uiT("messages.pendingTaskInputAbove_3872a125fb")}>
        <p className="mb-3 text-sm text-muted-foreground">{uiT("messages.aDecisionCardSits_9603817371")}</p>
        <TaskPendingInputExample />
      </Section>

      <Section title={uiT("messages.executionRecovery_ce899bed45")}>
        <p className="text-sm text-muted-foreground">{uiT("messages.recoveryRunsInThe_64269568ef")}</p>
        <p className="text-sm text-muted-foreground">{uiT("messages.whenRetainedFileRecovery_261f881a29")}</p>
      </Section>

      <Section title={uiT("messages.cloudSignInUnavailable_2253af974b")}>
        <CloudSignIn cloud={{ managed: true, managedBy: "paperclip-cloud", cloudBaseUrl: null, stackSlug: null }} returnTo="/" />
      </Section>

      <Section title={uiT("messages.savedProviderApiKeys_90ca15689b")}>
        <SavedProviderKeySelect options={[{ id: "example", label: "Claude API key (Your key)", binding: { type: "user_secret_ref", key: "ANTHROPIC_API_KEY", version: "latest" } }]} value="example" onChange={() => {}} loading={false} error={false} />
        <SavedProviderKeySelect options={[]} value="" onChange={() => {}} loading error={false} />
        <SavedProviderKeySelect options={[]} value="" onChange={() => {}} loading={false} error />
      </Section>

      <Section title={uiT("messages.voiceConversations_614dba61e2")}>
        <div className="flex flex-col gap-6">
          <VoiceControls state="working" agentName="Company Phone Agent" onStart={() => {}} onMute={() => {}} onEnd={() => {}} onResumeAudio={() => {}} />
          <VoiceControls state="failed" agentName="Company Phone Agent" error="Microphone access was denied. Allow access in your browser, then try again." onStart={() => {}} onMute={() => {}} onEnd={() => {}} onResumeAudio={() => {}} />
          <VoiceTranscript agentName="Company Phone Agent" entries={[
            { id: "ack", source: "agent", text: "I’m checking that now.", final: true },
            { id: "followup", source: "user", text: "Include the revised delivery address too.", final: true },
          ]} />
        </div>
      </Section>

      <Section title={uiT("messages.spekoProviderSetup_dd4d60fb8d")}>
        <SpekoPhoneCallbackForm onSave={() => {}} />
        <SpekoCallHistoryView onRetry={() => {}} />
        <div className="divide-y divide-border border-y border-border">
          <SpekoCallActivityItem presentation="activity" entry={{session: {id: "demo-call", companyId: "demo", endpointId: "demo", issueId: "demo-task", assignedAgentId: "demo-agent", state: "ended", mode: "browser", generation: 1, callerAuthority: "member", replyCursor: 0, createdAt: "2026-10-07T17:00:00Z", expiresAt: "2026-10-07T17:10:00Z", endedAt: "2026-10-07T17:02:00Z", errorCode: null}, report: {status: "pending", costMicroUsd: null, durationSeconds: null, updatedAt: null, transcript: []}}} />
          <SpekoUnapprovedCallActivityItem presentation="activity" call={{id: "demo-missed", state: "expired", createdAt: "2026-10-07T17:00:00Z", updatedAt: "2026-10-07T17:02:00Z"}} />
        </div>
        <SpekoPhoneLineForm onRefresh={() => {}} onSave={() => {}} />
        <SpekoIncomingCallCard call={{id: "demo", state: "awaiting_approval", approvalCode: "123456", createdAt: "2026-10-07T17:00:00Z", expiresAt: "2026-10-07T17:02:00Z", sessionId: null}} onDecide={() => {}} />
        <SpekoProviderSetup agentName="Company Phone Agent" callbackUrl="https://paperclip.example/api/voice-webhooks/example/tools" credentials={{}} onChange={() => {}} onConnect={() => {}} />
      </Section>

      <Section title={uiT("messages.externalAgentInvitation_9ad1ae39e3")}>
        <p className="text-sm text-muted-foreground">{uiT("messages.matchTheHarnessPicker_59afb1f1dc")}</p>
        <ExternalAgentPresetPicker onSelect={() => {}} />
        <DotConnectionChecks state={{ phase: "testing" }} />
        <ExternalAgentPresetPicker museEnabled onSelect={() => {}} />
        <MuseConnectionChecks state={{ paired: true, receiverDetected: true, backgroundReplyVerified: false, ready: false }} />
        <MuseConnectionChecks state={{ paired: true, receiverDetected: true, backgroundReplyVerified: true, ready: false, problem: "agent_unavailable" }} />
        <MuseConnectionChecks state={{ paired: true, receiverDetected: true, backgroundReplyVerified: true, ready: true }} />
        <MuseConnectionDetails connection={{ enabled: false, publicOrigin: null, agentStatus: "idle", agentLifecycleState: "ready", canConfigureConnection: true, binding: null, usage: null, cost: null }} onTest={() => {}} onRepair={() => {}} onPause={() => {}} onDisconnect={() => {}} onRefresh={() => {}} onAttest={() => {}} />
        <Dialog><DialogTrigger asChild><Button variant="outline">{uiT("messages.previewInvitationModal_10a0738b16")}</Button></DialogTrigger>
          <AnimatedDialogContent><div className="space-y-4 p-6"><DialogTitle>{uiT("messages.inviteAnExternalAgent_0c21d4548b")}</DialogTitle><DialogDescription>{uiT("messages.chooseAnAgentYou_84f73a6ff8")}</DialogDescription><ExternalAgentPresetPicker onSelect={() => {}} /></div></AnimatedDialogContent>
        </Dialog>
      </Section>

      <Section title={uiT("messages.browserSetupPrompt_c5b0da71a0")}>
        <p className="text-sm text-muted-foreground">{uiT("messages.useAgentsetuppromptForPrompts_f0b47f7599")}</p>
        <SetupPrompt prompt="Design guide example. This is a preview, not a real provider setup request." />
        <p className="text-sm text-muted-foreground">{uiT("messages.forANamedRecipient_507c1c9ca5")}</p>
        <SetupPrompt prompt="Design guide example for Dot. No live pairing code." label={uiT("common.copySetupPrompt")} title={uiT("messages.connectYourDot_767ddfb33a")} agent={{ name: "Dot", src: "/brands/adapters/openai-dot.svg" }} />
      </Section>

      <Section title={uiT("messages.connectionIntent_7a2a4540aa")}>
        <p className="text-sm text-muted-foreground">{uiT("messages.theTaskCardIs_54ec49737a")}</p>
        <div className="grid gap-4 xl:grid-cols-3">
          <IssueThreadInteractionCard
            interaction={pendingConnectionIntentInteraction}
            currentUserId={issueThreadInteractionFixtureMeta.currentUserId}
          />
          <IssueThreadInteractionCard
            interaction={retryConnectionIntentInteraction}
            currentUserId={issueThreadInteractionFixtureMeta.currentUserId}
          />
          <IssueThreadInteractionCard
            interaction={connectedConnectionIntentInteraction}
            currentUserId={issueThreadInteractionFixtureMeta.currentUserId}
          />
        </div>
      </Section>

      <Section title={uiT("messages.agentmailApiKey_87b0e5101f")}>
        <p className="text-sm text-muted-foreground">{uiT("messages.agentmailSetupHasTwo_385e9cc25b")}</p>
        <p className="text-sm text-muted-foreground">{uiT("messages.previewOnlyThisField_33fa45f59f")}</p>
        <div className="max-w-md">
          <AgentMailApiKeyField value={agentmailDemoKey} onChange={setAgentmailDemoKey} />
        </div>
      </Section>

      <Section title={uiT("messages.resizablePanels_4f98ed3771")}>
        <p className="text-sm text-muted-foreground">{uiT("messages.designSystemWrapperOver_5ed9fd825e")}{" "}<span className="font-mono">{uiT("messages.reactResizablePanels_317449096a")}</span>{" "}{uiT("messages.skillStudioDDrag_ee21b74ee9")}<span className="font-mono">{uiT("messages.minsizePx_0210b75ecf")}</span>{uiT("messages.constraintsAndTheMiddle_d13d6b6413")}</p>
        <div className="h-48 max-w-2xl overflow-hidden rounded-md border border-border">
          <ResizablePanelGroup>
            <ResizablePanel id="a" minSize="120px" className="bg-muted/30">
              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">{uiT("messages.panelA_e1010dcdb8")}</div>
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel id="b" minSize="120px" collapsible collapsedSize="40px" className="bg-muted/10">
              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">{uiT("messages.panelBCollapsible_9e3c09a563")}</div>
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel id="c" minSize="120px" className="bg-muted/30">
              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">{uiT("messages.panelC_8a631860e6")}</div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </Section>

      {/* ============================================================ */}
      {/*  INLINE BANNER + BUILT-IN AGENTS                              */}
      {/* ============================================================ */}
      <Section title={uiT("messages.webhookUrlWarnings_dd8bebbbdd")}>
        <div className="space-y-3">
          {["http://localhost:3100", "https://paperclip.internal", "https://paperclip.example-tailnet.ts.net", "http://paperclip.example.com", "not-a-url"].map((url) => <WebhookUrlWarning key={url} url={url} />)}
        </div>
      </Section>

      <Section title={uiT("messages.inlineBanner_15aba1d3e0")}>
        <p className="text-sm text-muted-foreground">{uiT("messages.tokenBackedFullWidth_d293a201ad")}<span className="font-mono">{uiT("messages.brandbanner_0f38377798")}</span>{" "}{uiT("messages.tonesUse_eb738c4649")}{" "}
          <span className="font-mono">{uiT("messages.info_06271baf49")}</span>{" "}{uiT("messages.forProvenanceContextAnd_04246ff9a2")}{" "}
          <span className="font-mono">{uiT("messages.warning_4bd9354bb6")}</span>{" "}{uiT("messages.forPausedAttentionSupports_08c70433be")}{" "}
          <span className="font-mono">{uiT("messages.bgYellow_40ebfdc4fd")}</span>/<span className="font-mono">{uiT("messages.bgBlue_ccd9ef468c")}</span>{" "}{uiT("messages.banners_20f31d31bf")}</p>
        <div className="space-y-3">
          <InlineBanner
            tone="info"
            title={uiT("messages.builtInAgent_4bdd2857aa")}
            actions={<Button variant="outline" size="sm">{uiT("messages.resetToDefaults_e240e635ff")}</Button>}
          >{uiT("messages.shipsWithPaperclipAnd_f7a276fa78")}{" "}<strong>{uiT("messages.briefs_997b201dac")}</strong>{uiT("messages.itCanBePaused_07b1fed81c")}</InlineBanner>
          <InlineBanner
            tone="warning"
            title={uiT("messages.briefsIsPaused_2cea4b8c3f")}
            actions={
              <>
                <Button variant="ghost" size="sm">{uiT("common.viewAgent")}</Button>
                <Button size="sm">{uiT("messages.resumeAgent_0bb60c4501")}</Button>
              </>
            }
          >{uiT("messages.itsBuiltInAgent_1deb8deeb7")}</InlineBanner>
          <InlineBanner
            tone="danger"
            title={uiT("messages.summaryGenerationFailed_6a0cb00af8")}
            actions={<Button size="sm">{uiT("common.retry")}</Button>}
          >{uiT("messages.theLinkedIssueReached_ad3323b16b")}</InlineBanner>
          <InlineBanner tone="info" compact>{uiT("messages.compactVariantForEmbedding_aa514eb482")}</InlineBanner>
        </div>
      </Section>

      <Section title={uiT("messages.textAttachmentTabs_6084f11d35")}>
        <p className="text-sm text-muted-foreground">{uiT("messages.uploadedTextOpensIn_12bd8a573d")}</p>
        <div className="grid gap-4 md:grid-cols-2">
          <TextAttachmentPreview title={uiT("messages.readmeMd_b335630551")} text={"# Project notes\n\nReview the **original** file."} markdown downloadUrl="data:text/markdown,%23%20Project%20notes" />
          <TextAttachmentPreview title={uiT("messages.notesTxt_e39538e7f2")} text="Plain text stays literal: <example>" markdown={false} downloadUrl="data:text/plain,Plain%20text" />
        </div>
      </Section>

      <Section title={uiT("messages.connectionRecovery_0840088e36")}>
        <SubSection title={uiT("messages.waitingForServer_86d02ea305")}>
          <CloudAccessError temporary retrying={false} onRetry={() => undefined} />
        </SubSection>
        <SubSection title={uiT("messages.checkingConnection_537585d95f")}>
          <CloudAccessError temporary retrying onRetry={() => undefined} />
        </SubSection>
        <SubSection title={uiT("messages.accessCheckFailed_302bc4e861")}>
          <CloudAccessError temporary={false} retrying={false} onRetry={() => undefined} />
        </SubSection>
      </Section>

      <Section title={uiT("messages.browserSessionFooter_06b1213336")}>
        <p className="text-sm text-muted-foreground">{uiT("messages.fitToPaneFollows_48b5fbf237")}</p>
        {(["running", "idle", "closing-soon", "closed"] as const).map((state) => (
          <SubSection key={state} title={state === "closing-soon" ? uiT("messages.closingSoon_79d9b7bcd5") : state}>
            <TaskBrowserFooter
              browser={{
                id: "design-browser", sessionId: "design-session", issueId: "design-task",
                status: state === "closing-soon" ? "idle" : state,
                runStatus: "completed", progress: null, error: null, costCents: 15,
                idleDeadline: new Date(state === "closing-soon" ? 282000 : 600000).toISOString(),
                expiresAt: null, createdAt: new Date(0).toISOString(),
              } satisfies TaskBrowser}
              now={0}
              onControl={() => {}}
              onReconnect={() => {}}
              onResize={() => {}}
            />
          </SubSection>
        ))}
      </Section>

      <Section title={uiT("messages.browserActivityInThe_b2b55b0b2d")}>
        <p className="text-sm text-muted-foreground">{uiT("messages.eachBrowserAppearsOnce_e5f9327b25")}</p>
        {(["starting", "running", "idle", "closed", "failed"] as const).map((status) => (
          <SubSection key={status} title={status}>
            <TaskBrowserActivity browser={{
              id: `design-${status}`, sessionId: `design-${status}`, issueId: "design-task", status,
              runStatus: "completed", progress: null, error: null, costCents: 0,
              idleDeadline: null, expiresAt: null, createdAt: new Date(0).toISOString(),
            }} onOpen={() => {}} />
          </SubSection>
        ))}
      </Section>

      <Section title={uiT("messages.mediaArtifacts_d7a87fbd17")}>
        <p className="text-sm text-muted-foreground">{uiT("messages.imagesAndVideosUse_22e9e02285")}</p>
        <div className="grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
          <MediaArtifactCard id="design-image" title={uiT("messages.launchArtwork_c361304ec7")} contentPath="/announcement-preview.svg" contentType="image/svg+xml" originalFilename="launch.svg" detail="Image" />
          <MediaArtifactCard id="design-video" title={uiT("messages.videoPreviewUnavailable_ba6b8bccdb")} contentPath="" contentType="video/mp4" originalFilename="preview.mp4" detail="Video" />
        </div>
      </Section>

      <Section title={uiT("messages.aiConnections_7d8087278d")}>
        <AiConnectionDesignExamples />
      </Section>

      <Section title={uiT("messages.builtInAgentLifecycle_c6dd7903ab")}>
        <p className="text-sm text-muted-foreground">{uiT("messages.aDerivedLifecycleChip_d3769aca3f")}{" "}
          <span className="font-mono">needs_setup</span> / <span className="font-mono">pending_approval</span>.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <BuiltInLifecycleChip status="needs_setup" />
          <BuiltInLifecycleChip status="pending_approval" />
          <BuiltInLifecycleChip status="needs_setup" compact />
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          <span className="font-mono">{uiT("messages.builtinagentgateAgentkey_f0c775e69b")}</span>{" "}{uiT("messages.composes_52c3473e4d")}{" "}
          <span className="font-mono">{uiT("messages.pageskeleton_e86e1cc8dd")}</span> + <span className="font-mono">{uiT("messages.emptystate_a422df8c8b")}</span>{" "}
          + <span className="font-mono">{uiT("messages.inlinebanner_5825a2ca81")}</span>{" "}{uiT("messages.toRenderTheLoading_0cf5cdf2ec")}</p>
      </Section>
    </div>
  );
}

function SkillSourceTreeShowcase() {
  const candidates = [
    { path: ".agents/review/SKILL.md", name: "Review", description: "Review changes before release.", error: null, inspection: { requirements: null, references: [], warnings: [], files: [
      { path: "SKILL.md", kind: "skill", sizeBytes: 120, encoding: "utf8" as const, executable: false },
      { path: "scripts/check.sh", kind: "script", sizeBytes: 45, encoding: "utf8" as const, executable: true },
    ] } },
    { path: ".agents/review/nested/SKILL.md", name: "Nested skill", description: "An independently selected package.", error: null, note: "New skill" },
    { path: "broken/SKILL.md", name: "Needs attention", description: null, error: "Missing required description." },
  ];
  const [selected, setSelected] = useState(new Set(candidates.map(skill => skill.path)));
  const [excluded, setExcluded] = useState<string[]>([]);
  return <SkillSourceTree candidates={candidates} selected={selected} excludedFolders={excluded} onChange={(paths, folders) => { setSelected(paths); setExcluded(folders); }} />;
}
