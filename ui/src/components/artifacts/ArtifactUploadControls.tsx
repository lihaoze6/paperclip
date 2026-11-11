import { useTranslation as useUiTranslation } from "@/i18n";
import { useRef, type ReactNode } from "react";
import { FileUp, Loader2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface ArtifactUploadEntry {
  id: string;
  filename: string;
  status: "uploading" | "error";
  error?: string;
}

export function ArtifactUploadButton({ onUpload }: { onUpload: (files: File[]) => void }) {
  const { t: uiT } = useUiTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  return <>
    <input ref={inputRef} type="file" multiple aria-label={uiT("messages.chooseArtifactFiles_42c7edf096")} className="hidden" onChange={(event) => {
      const files = Array.from(event.target.files ?? []);
      event.target.value = "";
      if (files.length) onUpload(files);
    }} />
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={uiT("messages.uploadFiles_4118deee6e")} className="size-(--sz-44px) bg-transparent text-muted-foreground hover:bg-transparent hover:text-foreground dark:hover:bg-transparent sm:size-9" onClick={() => inputRef.current?.click()}>
          <Upload aria-hidden="true" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{uiT("messages.uploadFiles_4118deee6e")}</TooltipContent>
    </Tooltip>
  </>;
}

export function ArtifactUploadContent({ children, empty = false, entries = [], onRetry, onDismiss }: {
  children?: ReactNode;
  empty?: boolean;
  entries?: ArtifactUploadEntry[];
  onRetry?: (id: string) => void;
  onDismiss?: (id: string) => void;
}) {
  const { t: uiT } = useUiTranslation();
  return <div className="flex min-h-full flex-col gap-3">
    {entries.length > 0 ? <ul className="flex flex-col gap-2" aria-label={uiT("messages.uploads_d084236cbc")}>
      {entries.map((entry) => <li key={entry.id} className="flex items-start gap-2 rounded-lg border border-border p-3">
        {entry.status === "uploading"
          ? <Loader2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 animate-spin text-muted-foreground motion-reduce:animate-none" />
          : <FileUp aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="break-words text-sm font-medium">{entry.filename}</span>
          <span role={entry.status === "error" ? "alert" : "status"} className={cn("text-xs", entry.status === "error" ? "text-destructive" : "text-muted-foreground")}>
            {entry.status === "uploading" ? uiT("common.uploading_5ce44d") : entry.error ?? uiT("messages.uploadFailedTryAgain_d42fb51e78")}
          </span>
        </div>
        {entry.status === "error" ? <div className="flex shrink-0 items-center gap-1">
          {onRetry ? <Button variant="ghost" size="sm" onClick={() => onRetry(entry.id)}>{uiT("common.retry")}</Button> : null}
          {onDismiss ? <Button variant="ghost" size="icon-sm" aria-label={uiT("messages.dismissUpload_7f93261683", { value0: entry.filename })} onClick={() => onDismiss(entry.id)}><X aria-hidden="true" /></Button> : null}
        </div> : null}
      </li>)}
    </ul> : null}
    {empty ? <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-12 text-center">
      <FileUp aria-hidden="true" className="size-6 text-muted-foreground" />
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium">{uiT("messages.addFilesToThis_43c37b57c0")}</p>
        <p className="text-sm text-muted-foreground">{uiT("messages.dropFilesAnywhereIn_d7a590371d")}</p>
      </div>
    </div> : children}
  </div>;
}
