import { useTranslation as useUiTranslation } from "@/i18n";
import { useId, useState } from "react";
import {
  Download,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export interface SlackAvatarProps {
  agentName: string;
  appName: string;
  avatarUrl: string;
}

/** Manual fallback shared by Slack onboarding and its Settings page. */
export function SlackAvatarContent({
  agentName,
  appName,
  avatarUrl,
  compact = false,
}: SlackAvatarProps & { compact?: boolean }) {
  const { t: uiT } = useUiTranslation();
  const id = useId();
  const filename = `${appName.replace(/[^a-zA-Z0-9_-]+/g, "-") || "agent"}-avatar.png`;
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  const download = async () => {
    if (downloading) return;
    setDownloading(true);
    setDownloadError(false);
    try {
      const response = await fetch(avatarUrl);
      if (
        !response.ok ||
        !response.headers.get("content-type")?.startsWith("image/png")
      )
        throw new Error("Avatar unavailable");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1_000);
    } catch {
      setDownloadError(true);
    } finally {
      setDownloading(false);
    }
  };
  return (
    <div className="space-y-8">
      <section
        aria-labelledby={`${id}-download`}
        className="flex flex-col items-start gap-6 sm:flex-row sm:items-center"
      >
        <img
          src={avatarUrl}
          width={512}
          height={512}
          alt={uiT("messages.sCliptoonAvatar_1c0c1b0eea", { value0: agentName })}
          className="size-40 shrink-0 rounded-lg bg-muted object-contain"
        />
        <div className="space-y-3">
          <div className="space-y-1">
            <h2 id={`${id}-download`} className="text-sm font-semibold">
              {compact
                ? uiT("messages.downloadYourAgentS_ce5bdd0903")
                : uiT("messages.downloadYourAgentS_fc5927ad10")}
            </h2>
            <p className="text-xs text-muted-foreground">{uiT("messages.pngReadyForSlack_1439257c77")}</p>
          </div>
          <Button variant="outline" asChild>
            <a
              href={avatarUrl}
              download={filename}
              aria-disabled={downloading}
              onClick={(event) => {
                event.preventDefault();
                void download();
              }}
            >
              {downloading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Download className="size-4" />
              )}{uiT("common.downloadAvatar")}</a>
          </Button>
          {downloadError && (
            <p role="alert" className="text-sm text-destructive">{uiT("messages.couldnTDownloadThe_f77ab7e7bc")}</p>
          )}
        </div>
      </section>

      <details open={compact ? undefined : true} className="space-y-4">
        <summary
          className={
            compact
              ? "cursor-pointer text-sm underline underline-offset-4"
              : "hidden"
          }
        >{uiT("messages.howToUploadIn_68a7030b41")}</summary>
        <section aria-labelledby={`${id}-upload`} className="space-y-4">
          <div className="space-y-1">
            <h2 id={`${id}-upload`} className="text-sm font-semibold">
              {compact ? uiT("messages.uploadItInSlack_9ef6fd056f") : uiT("messages.uploadItInSlack_733c836bb9")}
            </h2>
            <p className="text-sm text-muted-foreground">{uiT("messages.youLlUploadThe_19c451a3ee")}</p>
          </div>
          <ol className="list-decimal space-y-3 pl-5 text-sm">
            <li>
              <a
                href="https://api.slack.com/apps"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4"
              >{uiT("common.openSlackAppSettings")}{" "}
                <ExternalLink className="inline size-3" />
              </a>{" "}{uiT("messages.andChoose_566c1f30e5")}{" "}<strong>{appName}</strong>.
            </li>
            <li>{uiT("common.choose")}{" "}<strong>{uiT("messages.basicInformation_d094b334d8")}</strong>{uiT("messages.thenScrollTo_9a94022540")}{" "}
              <strong>{uiT("messages.displayInformation_6ad9785580")}</strong>.
            </li>
            <li>{uiT("messages.under_80e4ad056b")}{" "}<strong>{uiT("messages.appIconPreview_22ef051d0b")}</strong>{uiT("messages.clickTheAppIcon_ac8049f4e4")}{" "}
              <span className="break-all font-mono text-xs">{filename}</span>.
            </li>
            <li>{uiT("messages.confirmTheCropThen_483a16f11b")}{" "}<strong>{uiT("common.saveChanges_35322b")}</strong>{" "}{uiT("messages.inSlack_017245d54f")}</li>
          </ol>
        </section>
      </details>
    </div>
  );
}


export function SlackAvatarSettings(props: SlackAvatarProps) {
  const { t: uiT } = useUiTranslation();
  return (
    <section className="space-y-4" aria-label={uiT("messages.slackAvatar_761226caa9")}>
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">{uiT("messages.agentAvatar_fb65e8cf15")}</h2>
        <p className="text-sm text-muted-foreground">{uiT("messages.use_c36d819e7b")}{" "}{props.agentName}{uiT("messages.sAvatarSoYour_001b345bd1")}</p>
      </div>
      <SlackAvatarContent {...props} compact />
    </section>
  );
}
