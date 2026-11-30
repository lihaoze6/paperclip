import { useState } from "react";
import type { AutomationStartKind } from "@paperclipai/shared";
import { CalendarClock, Check, Copy, Hand, Radar, Webhook, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { copyTextToClipboard } from "@/lib/clipboard";
import { Link } from "@/lib/router";
import { cn } from "@/lib/utils";
import { t as translate, useTranslation } from "@/i18n";

/**
 * Small pieces the Automation view and the automation proposal card share:
 * the icon for each way an automation starts, and the webhook details a
 * person needs to finish setting one up (the address, and the secret once).
 */

/** One glyph per way an automation starts, so the kind never rests on words alone. */
export const AUTOMATION_START_ICON: Record<AutomationStartKind, LucideIcon> = {
  schedule: CalendarClock,
  webhook: Webhook,
  standing_check: Radar,
  on_request: Hand,
};

export function AutomationStartIcon({ kind, className }: { kind: AutomationStartKind; className?: string }) {
  const Icon = AUTOMATION_START_ICON[kind];
  return <Icon aria-hidden="true" className={cn("size-3.5 shrink-0 text-muted-foreground", className)} />;
}

function CopyField({ label, value }: { label: string; value: string }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const copy = async () => {
    try {
      await copyTextToClipboard(value);
      setCopied(true);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      <div className="flex min-w-0 items-center gap-2">
        <Input aria-label={label} value={value} readOnly className="h-8 min-w-0 flex-1 font-mono text-xs" onFocus={(event) => event.currentTarget.select()} />
        <Button type="button" variant="outline" size="sm" onClick={copy} aria-label={t("messages.copyLabel_948cb2b942", { label: label.toLowerCase() })}>
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copied ? t("common.copied") : t("common.copy")}
        </Button>
      </div>
      {failed ? <span role="alert" className="text-xs text-destructive">{t("messages.couldnTCopySelectTheTextAndCopyIt_6cbe499fc5")}</span> : null}
    </div>
  );
}

/** How calls to a webhook are secured, in plain words. */
export function webhookSecuredWords(signingMode: string | null | undefined): string {
  switch (signingMode) {
    case "bearer":
    case null:
    case undefined:
      return translate("messages.eachCallSendsTheSecretAsABearerTokenAuthorizationBearerSecret_eabdc48123");
    case "none":
      return translate("messages.callsAreNotSignedTheAddressItselfIsTheSecret_cc2ff2e88d");
    default:
      return translate("messages.callsAreSignedWithTheSecret_f3b900a60c");
  }
}

/**
 * What a person needs to finish a webhook: the address to call and how calls
 * are secured, and right after it was set up, the secret itself, once.
 */
export function WebhookDetails({
  url,
  secret,
  signingMode,
  routineHref,
  className,
}: {
  url: string;
  /** Only right after accepting: never stored, never shown again. */
  secret?: string | null;
  signingMode: string | null | undefined;
  /** Where a new secret can be made. */
  routineHref?: string | null;
  className?: string;
}) {
  const { t } = useTranslation();
  return (
    <div className={cn("flex min-w-0 flex-col gap-3 rounded-md border border-border bg-muted/30 p-3", className)} data-webhook-details="">
      <p className="text-sm text-foreground">
        {t("messages.giveTheOtherSystemThisAddressEachCallPostStartsOneRun_7f7ebdfc91")}
      </p>
      <CopyField label={t("messages.addressToCall_3e09aa3e57")} value={url} />
      {secret ? (
        <>
          <CopyField label={t("common.secret")} value={secret} />
          <p className="text-xs text-muted-foreground">
            {t("messages.saveTheSecretNowItIsShownOnlyThisOnce_adf7989d73")} {webhookSecuredWords(signingMode)}
          </p>
        </>
      ) : (
        <p className="text-xs text-muted-foreground">
          {webhookSecuredWords(signingMode)} {t("messages.theSecretWasShownOnceWhenItWasSetUp_95ef522acc")}
          {routineHref ? <> {t("messages.youCanMakeANewOneFrom_ab903f1b9f")} <Link to={routineHref} className="underline underline-offset-4 hover:text-foreground">{t("messages.theAutomationSPage_1d86b2541e")}</Link>.</> : null}
        </p>
      )}
    </div>
  );
}
