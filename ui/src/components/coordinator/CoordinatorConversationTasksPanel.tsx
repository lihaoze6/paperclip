import { useTranslation as useUiTranslation } from "@/i18n";
import { useQueryView } from "@/components/QueryView";
import { useMemo, useState } from "react";
import { useCoordinatorChatTaskHandoffs } from "./CoordinatorChatTaskHandoffs";
import { CoordinatorCreatedTaskLink } from "./CoordinatorTaskCommitment";
import { ToolbarSearch } from "@/components/ToolbarSearch";
import { NativeSelect } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

/** The task list is source-conversation scoped, independent of reassignment. */
export function CoordinatorConversationTasksPanel({ conversationIssueId }: { conversationIssueId: string }) {
  const { t: uiT } = useUiTranslation();
  const tasks = useCoordinatorChatTaskHandoffs(conversationIssueId);
  const tasksView = useQueryView(tasks);
  const waiting = ["loading", "reconnecting"].includes(tasksView.kind);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return tasks.handoffs.filter(task => (!status || task.status === status) && (!needle || `${task.identifier ?? ""} ${task.title}`.toLocaleLowerCase().includes(needle)))
      .sort((a, b) => sort === "title" ? a.title.localeCompare(b.title) : (sort === "oldest" ? 1 : -1) * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()));
  }, [tasks.handoffs, query, status, sort]);
  return <section className="space-y-4" aria-label={uiT("messages.tasksFromThisConversation_8752e6d1a1")}>
    <div className="space-y-1"><h2 className="text-lg font-medium">{uiT("common.tasks")}</h2><p className="text-sm text-muted-foreground">{uiT("messages.createdFromThisConversation_379e4f9c80")}</p></div>
    <ToolbarSearch query={query} onQueryChange={setQuery} label={uiT("messages.searchConversationTasks_a85cd5124a")} placeholder={uiT("messages.searchTasksOrIds_79f9b89a0d")} />
    <div className="flex flex-wrap gap-2">
      <NativeSelect value={status} onChange={event => setStatus(event.target.value)} aria-label={uiT("messages.filterConversationTasksBy_de43fd9c3d")} className="w-auto"><option value="">{uiT("common.allStatuses")}</option><option value="todo">{uiT("messages.readyToStart_bc403cd60f")}</option><option value="in_progress">{uiT("common.inProgress")}</option><option value="in_review">{uiT("messages.needsReview_07297fa94a")}</option><option value="blocked">{uiT("common.blocked")}</option><option value="done">{uiT("common.done")}</option><option value="cancelled">{uiT("common.cancelled")}</option></NativeSelect>
      <NativeSelect value={sort} onChange={event => setSort(event.target.value)} aria-label={uiT("messages.sortConversationTasks_60587310b9")} className="w-auto"><option value="newest">{uiT("common.newestFirst")}</option><option value="oldest">{uiT("common.oldestFirst")}</option><option value="title">{uiT("common.title")}</option></NativeSelect>
    </div>
    {waiting && <p role="status" className="text-sm text-muted-foreground">{uiT("common.loadingTasks")}</p>}
    {(tasksView.kind === "error") && <div role="alert" className="space-y-2"><p className="text-sm">{uiT("messages.tasksCouldnTLoad_6efc21ac5f")}</p><Button variant="outline" onClick={() => void tasks.refetch()}>{uiT("common.retry")}</Button></div>}
    <div className="space-y-3">{visible.map(task => <div key={task.id} className="overflow-hidden rounded-xl border border-border bg-card"><CoordinatorCreatedTaskLink task={task} /></div>)}</div>
    {!waiting && !(tasksView.kind === "error") && !visible.length && <p className="py-4 text-sm text-muted-foreground">{query || status ? uiT("messages.noLoadedTasksMatch_d41a500a2c") : uiT("messages.tasksCreatedFromThis_1dbab0dd1a")}</p>}
    {tasks.hasNextPage && <Button variant="outline" disabled={tasks.isFetchingNextPage} onClick={() => void tasks.fetchNextPage()}>{tasks.isFetchingNextPage ? uiT("common.loading") : uiT("messages.loadMoreTasks_af07ba09cb")}</Button>}
  </section>;
}
