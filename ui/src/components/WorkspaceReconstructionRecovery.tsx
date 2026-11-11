import { useTranslation as useUiTranslation } from "@/i18n";
import { useQueryView } from "@/components/QueryView";
import { describeError } from "@/api/errors";
import { useId, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { ExecutionBlocker } from "@paperclipai/shared";
import { issuesApi } from "../api/issues";
import { queryKeys } from "../lib/queryKeys";
import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { NativeSelect } from "./ui/select";

export function WorkspaceReconstructionRecovery({ issueId, blocker, canManage, onRecorded }: {
  issueId: string; blocker: ExecutionBlocker; canManage: boolean; onRecorded: () => void;
}) {
  const { t: uiT } = useUiTranslation();
  const id = useId();
  const [selected, setSelected] = useState<string[]>([]);
  const [missingWork, setMissingWork] = useState("");
  const [outcomeEvidence, setOutcomeEvidence] = useState("");
  const [actionOutcome, setActionOutcome] = useState<"completed" | "not_performed" | "mixed">("mixed");
  const [acknowledged, setAcknowledged] = useState(false);
  const files = useQuery({ queryKey: queryKeys.issues.attachments(issueId),
    queryFn: () => issuesApi.listAttachments(issueId), enabled: canManage });
  const filesView = useQueryView(files);
  const currentSelection = selected.filter(id => files.data?.some(file => file.id === id));
  const submit = useMutation({
    mutationFn: () => issuesApi.reconstructWorkspace(issueId, {
      actionId: blocker.recoveryActionId!, runId: blocker.runId!, expectedStatusVersion: blocker.workspaceRecoveryStatusVersion!,
      attachmentIds: currentSelection, missingWork: missingWork.trim(), actionOutcome, outcomeEvidence: outcomeEvidence.trim(), acknowledgeLostWork: true,
    }), onSuccess: onRecorded,
  });
  return <details className="w-full">
    <summary className="cursor-pointer">{uiT("messages.continueFromSavedSources_8e121d5d6a")}</summary>
    <p>{uiT("messages.theOriginalWorkspaceWas_4eb3a16c32")}</p>
    {canManage ? <div className="flex flex-col gap-2">
      <p>{uiT("messages.selectTaskAttachmentsTo_81eba32bc4")}</p>
      <fieldset disabled={submit.isPending} className="flex flex-col gap-2">
        <legend>{uiT("messages.savedSourceAttachments_905d6825e5")}</legend>
        {files.data?.map(file => <div key={file.id} className="flex items-center gap-2">
          <Checkbox id={`${id}-${file.id}`} checked={selected.includes(file.id)} onCheckedChange={checked =>
            setSelected(current => checked === true ? [...current, file.id] : current.filter(value => value !== file.id))} />
          <Label htmlFor={`${id}-${file.id}`}>{file.originalFilename ?? uiT("common.attachment")} ({file.byteSize}{" "}{uiT("messages.bytes_a5307f7a3d")}</Label>
        </div>)}
        {files.isPending && <p>{uiT("messages.loadingSavedAttachments_32fa1e469f")}</p>}
        {files.data?.length === 0 && <p>{uiT("messages.attachTheSurvivingSource_40213a4193")}</p>}
        <Label htmlFor={`${id}-missing`}>{uiT("messages.missingWorkAndReconstruction_72180f1447")}</Label>
        <Textarea id={`${id}-missing`} maxLength={12000} value={missingWork} onChange={event => setMissingWork(event.target.value)} />
        <Label htmlFor={`${id}-outcome`}>{uiT("messages.previouslyCompletedExternalActions_9929947aaf")}</Label>
        <NativeSelect id={`${id}-outcome`} value={actionOutcome} onChange={event => setActionOutcome(event.target.value as typeof actionOutcome)}>
          <option value="mixed">{uiT("messages.someCompletedSomeNot_ce9ef19dec")}</option>
          <option value="not_performed">{uiT("messages.nonePerformed_380c78975e")}</option>
          <option value="completed">{uiT("messages.allCompleted_1c935e34e6")}</option>
        </NativeSelect>
        <Label htmlFor={`${id}-evidence`}>{uiT("messages.evidenceAndActionsThat_9f1e6f6653")}</Label>
        <Textarea id={`${id}-evidence`} maxLength={12000} value={outcomeEvidence} onChange={event => setOutcomeEvidence(event.target.value)} />
        <div className="flex items-center gap-2">
          <Checkbox id={`${id}-ack`} checked={acknowledged} onCheckedChange={checked => setAcknowledged(checked === true)} />
          <Label htmlFor={`${id}-ack`}>{uiT("messages.continueFromTheseSources_d3b054448d")}</Label>
        </div>
      </fieldset>
      <div className="flex justify-end">
        <Button disabled={submit.isPending || !acknowledged || currentSelection.length === 0 || missingWork.trim().length < 20 || outcomeEvidence.trim().length < 20}
          onClick={() => submit.mutate()}>{submit.isPending ? uiT("messages.queuing_37255b74c5") : uiT("messages.rebuildAndContinue_f95a0b7740")}</Button>
      </div>
      {(filesView.kind === "error") && <p role="alert" className="text-destructive">{describeError(files.error).body}</p>}
      {submit.error && <p role="alert" className="text-destructive">{describeError(submit.error).body}</p>}
    </div> : <p>{uiT("messages.aBoardMemberWith_bff7d5a994")}</p>}
  </details>;
}
