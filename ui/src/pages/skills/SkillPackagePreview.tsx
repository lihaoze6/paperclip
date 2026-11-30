import { useTranslation as useUiTranslation } from "@/i18n";
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, FileImage, AlertTriangle } from 'lucide-react';
import type { SkillSourceDiscoveryRequest, SkillRepositoryPackage } from '@paperclipai/shared';
import { skillSourcesApi } from '@/api/skillSources';
import { queryKeys } from '@/lib/queryKeys';
import { FileTree, buildFileTree, collectAllPaths } from '@/components/FileTree';
import { QueryErrorState, useQueryView } from '@/components/QueryView';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Link } from '@/lib/router';
import type { SkillTreeCandidate } from './SkillSourceTree';
import { ANALYTICS_MASK_CLASS } from "@/lib/analytics/privacy";
import { cn } from "@/lib/utils";

export function SkillPackagePreview({ companyId, repository, commitSha, skill, initialFile, repositoryPackage, onClose }: {
  companyId: string; repository: SkillSourceDiscoveryRequest; commitSha: string | null;
  repositoryPackage?: SkillRepositoryPackage; skill: SkillTreeCandidate; initialFile?: string; onClose: () => void;
}) {
  const { t: uiT } = useUiTranslation();
  const inspection = repositoryPackage ? { ...repositoryPackage, references: [] } : skill.inspection;
  const [filePath, setFilePath] = useState(initialFile ?? (repositoryPackage ? skill.path : 'SKILL.md'));
  const nodes = buildFileTree(Object.fromEntries((inspection?.files ?? []).map(file => [file.path, null]))).sort((a, b) => Number(b.name === 'SKILL.md') - Number(a.name === 'SKILL.md'));
  const [collapsed, setCollapsed] = useState(new Set<string>());
  const expanded = new Set([...collectAllPaths(nodes, 'dir')].filter(path => !collapsed.has(path)));
  const file = inspection?.files.find(file => file.path === filePath);
  const root = skill.path.includes('/') ? skill.path.slice(0, skill.path.lastIndexOf('/')) : '';
  const repositoryFilePath = repositoryPackage ? filePath : filePath === 'SKILL.md' ? skill.path : [root, filePath].filter(Boolean).join('/');
  const preview = useQuery({
    queryKey: [...queryKeys.skillSources.preview(companyId, repository.repositoryUrl, repository.connectionId ?? null, commitSha, skill.path, filePath), repository.packageMode ?? 'skills'],
    queryFn: () => skillSourcesApi.preview(companyId, { ...repository, commitSha: commitSha!, skillPath: skill.path, filePath: repository.packageMode === 'repository' ? repositoryFilePath : filePath }),
    enabled: Boolean(commitSha && file), staleTime: 5 * 60_000, refetchOnWindowFocus: false,
  });
  const previewView = useQueryView(preview);
  const githubPath = repositoryPackage ? filePath : filePath === 'SKILL.md' ? skill.path : [root, filePath].filter(Boolean).join('/');
  const githubUrl = commitSha ? `${repository.repositoryUrl}/blob/${commitSha}/${githubPath.split('/').map(encodeURIComponent).join('/')}` : repository.repositoryUrl;
  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
    <DialogContent className="flex max-h-(--sz-calc-18) flex-col overflow-y-auto p-4 sm:max-w-4xl sm:p-6">
      <DialogHeader>
        <DialogTitle>{repositoryPackage ? uiT("messages.includedRepositoryFiles_82ab7e4ac5") : skill.name}</DialogTitle>
        <DialogDescription className="break-all font-mono text-xs">{repositoryPackage ? uiT("messages.repositoryRoot_f315d74513") : root || uiT("messages.repositoryRoot_f315d74513")}/ · {inspection?.files.length ?? skill.fileCount ?? '?'}{" "}{uiT("messages.files_3d7db37d08")}{commitSha ? ` · ${commitSha.slice(0, 8)}` : ''}</DialogDescription>
      </DialogHeader>
      {!inspection && <p role="status" className="text-sm text-muted-foreground">{uiT("messages.refreshThisSourceTo_dae4b823e9")}</p>}
      {skill.error && <p className="text-sm text-muted-foreground">{uiT("messages.needsSetup_8d542bd4b2")}{" "}{skill.error}</p>}
      {inspection?.requirements && <section className="rounded-md border border-border bg-muted/30 p-3 text-sm">
        <h3 className="font-medium">{uiT("messages.runtimeRequirements_e543e80b09")}</h3>
        <p className="mt-1 whitespace-pre-wrap text-muted-foreground">{inspection.requirements}</p>
      </section>}
      {Boolean(inspection?.references.length) && <section className="rounded-md border border-border p-3 text-sm" aria-label={uiT("messages.packageReferenceWarnings_0993412a25")}>
        <h3 className="flex items-center gap-2 font-medium"><AlertTriangle className="size-4" />{uiT("messages.filesNotIncluded_8c0ed17939")}</h3>
        <ul className="mt-2 space-y-2">
          {inspection!.references.map(reference => <li key={`${reference.fromPath}:${reference.resolvedPath}`} className="break-all text-xs">
            <span className="font-mono">{reference.target}</span> · {reference.kind === 'outside_package' ? uiT("messages.outsideThisPackage_8e6abf834b") : uiT("common.notFound")}
            <span className="text-muted-foreground">{" "}{uiT("messages.referencedIn_f3875592b8")}{" "}{reference.fromPath}</span>
          </li>)}
        </ul>
      </section>}
      {Boolean(inspection?.warnings.length) && <details className="text-xs text-muted-foreground">
        <summary className="cursor-pointer">{uiT("messages.contentAudit_7a62e5e657")}{" "}{inspection!.warnings.length} {inspection!.warnings.length === 1 ? uiT("messages.notice_9368a7d21e") : uiT("messages.notices_7367ab9a45")}</summary>
        <ul className="mt-2 space-y-1">{inspection!.warnings.map(warning => <li key={warning}>{warning}</li>)}</ul>
      </details>}
      {inspection && <div className="flex min-h-0 flex-col overflow-hidden rounded-md border border-border md:flex-row">
        <div className="max-h-48 shrink-0 overflow-auto border-b border-border py-1 md:max-h-(--sz-480px) md:w-56 md:border-b-0 md:border-r">
          <FileTree nodes={nodes} selectedFile={filePath} expandedDirs={expanded} showCheckboxes={false} wrapLabels={false}
            ariaLabel="Included package files" onSelectFile={setFilePath} onToggleDir={path => setCollapsed(previous => { const next = new Set(previous); if (next.has(path)) next.delete(path); else next.add(path); return next; })} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/30 px-3 py-2 text-xs">
            <span className="break-all font-mono">{filePath}</span>
            {file && <span className="text-muted-foreground">{file.sizeBytes.toLocaleString()}{" "}{uiT("messages.bytes_277089d91c")}{file.executable ? (" " + uiT("messages.executable_996539fc48")) : ''}</span>}
          </div>
          <div className="max-h-(--sz-480px) min-h-40 overflow-auto p-3">
            {(preview.isFetching || previewView.kind === 'reconnecting') && <p role="status" className="text-sm text-muted-foreground">{uiT("messages.loadingPreview_c4cf2b2ccb")}</p>}
            {previewView.kind === 'error' && <div className="space-y-2 text-sm"><QueryErrorState size="inline" error={preview.error} action={uiT("messages.loadThePreview_d0fd03f1db")} onRetry={previewView.retry} retrying={previewView.isFetching} /> <Link to="/apps" className="underline">{uiT("messages.manageGithubAccess_7874aa288d")}</Link></div>}
            {skill.error && <p className="text-sm text-muted-foreground">{uiT("messages.previewUnavailableForA_bb6891e457")}</p>}
            {preview.data?.file.encoding === 'base64' && <div className="flex flex-col items-center gap-3 py-8 text-sm text-muted-foreground"><FileImage className="size-6" /><p>{uiT("messages.binaryAssetIncludedWithout_17dcc223d8")}</p><p className="text-xs">{uiT("messages.openOnGithubTo_54f0bb55c2")}</p></div>}
            {preview.data?.content !== null && preview.data?.content !== undefined && <pre className={cn("whitespace-pre-wrap break-words font-mono text-xs leading-relaxed", ANALYTICS_MASK_CLASS)}>{preview.data.content}</pre>}
            {preview.data?.truncated && <p className="mt-3 text-xs text-muted-foreground">{uiT("messages.showingTheFirstKb_c2a5bddad6")}</p>}
          </div>
        </div>
      </div>}
      <div className="flex items-center justify-between gap-3"><Button type="button" variant="outline" onClick={onClose}>{uiT("messages.backToSelection_3dadc4096c")}</Button><Button asChild variant="ghost" size="sm"><a href={githubUrl} target="_blank" rel="noreferrer">{uiT("messages.openOnGithub_03f6988581")}<ExternalLink className="size-3.5" /></a></Button></div>
    </DialogContent>
  </Dialog>;
}
