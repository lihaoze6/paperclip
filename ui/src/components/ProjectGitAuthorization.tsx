import { useTranslation as useUiTranslation } from "@/i18n";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Project } from "@paperclipai/shared";
import { projectsApi } from "@/api/projects";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { ANALYTICS_MASK_CLASS } from "@/lib/analytics/privacy";
import { cn } from "@/lib/utils";

export function ProjectGitAuthorization({ project }: { project: Project }) {
  const { t: uiT } = useUiTranslation();
  const client = useQueryClient();
  const key = ["project-git-authorization", project.companyId, project.id];
  const authorization = useQuery({
    queryKey: key,
    queryFn: () => projectsApi.gitAuthorization(project.id),
  });
  const [selected, setSelected] = useState<string>("");
  const save = useMutation({
    mutationFn: (grantId: string | null) => projectsApi.setGitAuthorization(project.id, grantId),
    onSuccess: (data) => {
      client.setQueryData(key, data);
      setSelected("");
    },
  });
  const data = authorization.data;
  return (
    <section aria-label={uiT("messages.backgroundGithubAuthorization_6ac61feb1e")} className="flex flex-col gap-3 py-4">
      <h3 className="text-sm font-medium">{uiT("messages.backgroundGithubAuthorization_6ac61feb1e")}</h3>
      <p className="text-sm text-muted-foreground">{uiT("messages.allowThisProjectS_de40d6c989")}</p>
      {data?.grantId && (
        <p role="status" className={cn("text-sm", ANALYTICS_MASK_CLASS)}>
          Authorized:{" "}
          {data.options.find((option) => option.grantId === data.grantId)?.login ??
            uiT("messages.selectedGrantUnavailableOr_f1a68b7e2a")}
        </p>
      )}
      {data && (
        <div className="flex flex-wrap gap-2">
          <Select value={selected} onValueChange={setSelected} disabled={save.isPending}>
            <SelectTrigger aria-label="Your GitHub authorization" className={ANALYTICS_MASK_CLASS}>
              <SelectValue placeholder={uiT("messages.selectYourGithubAccount_050221ab6b")} />
            </SelectTrigger>
            <SelectContent>
              {data.options.map((option) => (
                <SelectItem key={option.grantId} value={option.grantId} className={ANALYTICS_MASK_CLASS}>
                  {option.login} · {option.connectionName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button disabled={!selected || save.isPending} onClick={() => save.mutate(selected)}>{uiT("messages.authorizeProject_af3b7f80b6")}</Button>
          {data.grantId && (
            <Button variant="outline" disabled={save.isPending} onClick={() => save.mutate(null)}>{uiT("messages.revokeAuthorization_4205f49073")}</Button>
          )}
        </div>
      )}
      {data && !data.options.length && (
        <p className="text-sm text-muted-foreground">{uiT("messages.connectYourGithubAccount_8016048927")}</p>
      )}
      {(authorization.error || save.error) && (
        <p role="alert" className="text-sm text-destructive">
          {(authorization.error || save.error)?.message}
        </p>
      )}
    </section>
  );
}
