import { useLocalizedTextState } from "@/i18n/useLocalizedTextState";
import { useTranslation as useUiTranslation } from "@/i18n";
import { useState } from "react";
import { Check, FolderOpen, Loader2, Plus, X } from "lucide-react";
import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
import { Input } from "./ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";

export interface AllowedProjectsEditorProps {
  projects: Array<{ id: string; name: string }>;
  projectIds: string[];
  canManage: boolean;
  agentName: string;
  onSave: (projectIds: string[]) => Promise<unknown>;
}

export function AllowedProjectsEditor({ projects, projectIds, canManage, agentName, onSave }: AllowedProjectsEditorProps) {
  const { t: uiT } = useUiTranslation();
  const [added, setAdded] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError, renderErrorText] = useLocalizedTextState<string | null>(null);
  const pending = added.filter(id => !projectIds.includes(id));
  const visibleIds = [...new Set([...projectIds, ...pending])];
  const name = (id: string) => projects.find(project => project.id === id)?.name ?? "Unavailable project";
  const matches = projects.filter(project => project.name.toLowerCase().includes(query.toLowerCase()));

  async function save() {
    if (!canManage || saving || !pending.length) return;
    setSaving(true); setError(null); setSaved(false);
    try { await onSave(pending); setAdded([]); setSaved(true); }
    catch (failure) { setError.fromSource((failure instanceof Error ? { value: failure.message } : { value: "Couldn’t save project access.", key: "messages.couldnTSaveProject_a4297fa846" })); }
    finally { setSaving(false); }
  }

  return <section aria-label={uiT("common.allowedProjects")} className="space-y-4">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="space-y-1"><h3 className="text-sm font-semibold">{uiT("common.allowedProjects")}</h3>
        <p className="text-sm text-muted-foreground">{uiT("messages.projectsWhoseTasksAnd_ddc99f3636")}</p></div>
      {canManage && <Popover open={open} onOpenChange={setOpen}><PopoverTrigger asChild>
        <Button variant="outline" size="sm" disabled={saving}><Plus className="size-4" aria-hidden />{uiT("common.addProject")}</Button>
      </PopoverTrigger><PopoverContent align="end" className="w-72 space-y-3">
        <Input aria-label={uiT("common.searchProjects")} placeholder={uiT("messages.searchProjects_b0c5facf52")} value={query} onChange={event => setQuery(event.target.value)} />
        <div className="max-h-64 space-y-1 overflow-y-auto">{matches.map(project => <label key={project.id} className="flex cursor-pointer items-start gap-3 rounded-md px-2 py-2 hover:bg-accent">
          <Checkbox aria-label={project.name} checked={projectIds.includes(project.id) || pending.includes(project.id)} disabled={projectIds.includes(project.id)} className="mt-0.5"
            onCheckedChange={checked => { setAdded(current => checked ? [...new Set([...current, project.id])] : current.filter(id => id !== project.id)); setSaved(false); }} />
          <span className="min-w-0 text-sm">{project.name}{projectIds.includes(project.id) && <span className="block text-xs text-muted-foreground">{uiT("messages.alreadyAllowed_1761b7cb50")}</span>}</span>
        </label>)}</div>
        {!matches.length && <p className="text-sm text-muted-foreground">{uiT("common.noProjectsFound")}</p>}
        <Button variant="secondary" size="sm" className="w-full" onClick={() => setOpen(false)}>{uiT("common.done")}</Button>
      </PopoverContent></Popover>}
    </div>
    {visibleIds.length ? <ul aria-label={uiT("common.allowedProjects")} className="divide-y divide-border rounded-lg border">
      {visibleIds.map(id => <li key={id} className="flex items-center gap-3 p-4">
        <FolderOpen className="size-4 shrink-0 text-muted-foreground" aria-hidden /><span className="min-w-0 flex-1 break-words text-sm font-medium">{name(id)}</span>
        {projectIds.includes(id) ? <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Check className="size-3.5" aria-hidden />{uiT("common.allowed")}</span>
          : <><span className="text-xs text-muted-foreground">{uiT("messages.toAdd_0546c1c662")}</span><Button variant="ghost" size="icon-sm" disabled={saving} aria-label={uiT("messages.undoAdding_7f7073bca5", { value0: name(id) })} onClick={() => setAdded(current => current.filter(value => value !== id))}><X className="size-4" aria-hidden /></Button></>}
      </li>)}
    </ul> : <p className="text-sm text-muted-foreground">{uiT("messages.noProjectsAllowedYet_1369b8b0fe")}</p>}
    {!canManage && <p className="text-sm text-muted-foreground">{uiT("messages.aPersonWithAgent_d4e0efa0e0")}</p>}
    {pending.length > 0 && <div className="space-y-2 rounded-md bg-muted p-4 text-sm">
      <p className="font-medium">{uiT("messages.addAccessTo_eb67a689b2")}{" "}{pending.map(name).join(", ")}</p>
      <p className="text-muted-foreground">{agentName}{" "}{uiT("messages.willBeAbleTo_4e546ddffd")}{" "}{pending.length === 1 ? uiT("messages.thisProject_11453073e0") : uiT("messages.theseProjects_73e9530442")}{uiT("messages.existingProjectAccessAnd_600b7f45dd")}</p>
    </div>}
    {error && <p role="alert" className="text-sm text-destructive">{uiT("messages.couldnTSaveProject_f0a0f42c41")}{" "}{renderErrorText(error)}</p>}
    {saved && <p role="status" className="inline-flex items-center gap-2 text-sm"><Check className="size-4" aria-hidden />{uiT("messages.projectAccessSavedReturn_33e0428e0c")}</p>}
    {canManage && <div className="flex items-center justify-between gap-3 border-t pt-4">
      <Button variant="ghost" disabled={saving || !pending.length} onClick={() => { setAdded([]); setError(null); setSaved(false); }}>{uiT("common.cancel")}</Button>
      <Button disabled={saving || !pending.length} onClick={() => void save()}>{saving && <Loader2 className="size-4 animate-spin" aria-hidden />}{saving ? uiT("messages.savingAccess_49299db6a7") : error ? uiT("messages.trySavingAgain_b04cf46c3a") : uiT("messages.saveProjectAccess_6d52d1e037")}</Button>
    </div>}
  </section>;
}
