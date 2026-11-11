import { useTranslation as useUiTranslation } from "@/i18n";
import type { ProjectSkillRepository } from '@paperclipai/shared';
import { GithubIcon } from '@/components/icons/github-icon';
import { Button } from '@/components/ui/button';
import { LoaderCircle } from 'lucide-react';

export function ProjectSkillRepositoryRow({ repository, pending, backgroundPending, disabled, onImport }: {
  repository: ProjectSkillRepository;
  pending?: boolean;
  backgroundPending?: boolean;
  disabled?: boolean;
  onImport: () => void;
}) {
  const { t: uiT } = useUiTranslation();
  const actionPending = pending || repository.status === 'pending';
  const importing = actionPending || backgroundPending;
  return <section className="flex flex-col gap-2 py-3" aria-label={uiT("messages.skillsFrom_70b0b28d92", { value0: repository.projectName })} aria-busy={Boolean(importing)}>
    <div className="flex items-center gap-3">
      <GithubIcon className="size-5 shrink-0 text-muted-foreground" />
      <div className="min-w-0 flex-1">
        <a href={repository.repositoryUrl} target="_blank" rel="noreferrer" className="block truncate text-sm font-medium hover:underline">
          {repository.repositoryUrl.replace('https://github.com/', '')}
        </a>
        <p className="truncate text-xs text-muted-foreground">{repository.projectName} · {repository.trackingRef === 'HEAD' ? uiT("common.defaultBranch") : repository.trackingRef}{repository.projectVisibility === 'private' ? (" " + uiT("messages.projectAccess_5e630ff848")) : ''}</p>
      </div>
      <Button size="sm" variant="outline" disabled={actionPending || disabled} onClick={onImport}>
        {importing && <LoaderCircle className="size-3.5 animate-spin motion-reduce:animate-none" />}
        {actionPending ? uiT("messages.importing_c01c4324f1") : repository.status === 'error' ? uiT("messages.retryImport_0bc65fbb23") : backgroundPending ? uiT("messages.importRemainingSkills_72600ba580") : uiT("messages.importSkills_8206b47584")}
      </Button>
    </div>
    {importing && <p role="status" className="ml-8 text-xs text-muted-foreground">{pending ? uiT("messages.startingImport_d4840ced34") : repository.importState === 'importing'
      ? uiT("messages.checkingRepositoryForSkills_aa7487e64d") : uiT("messages.importQueuedSkillsWill_82e6c8db79")}</p>}
    {repository.lastError && <p role="alert" className="text-sm text-destructive">{repository.lastError}</p>}
  </section>;
}
