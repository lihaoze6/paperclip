import { useTranslation as useUiTranslation } from "@/i18n";
import type { ReactNode } from "react";
import type { ProviderFailure } from "@paperclipai/shared";
import { InlineBanner } from "./InlineBanner";
import { useTranslation as useWorkturnTranslation } from "@/i18n";


const labels: Record<ProviderFailure["category"], string> = {
  rate_limit: "Rate limit reached", quota_exhausted: "Usage allowance exhausted",
  authentication: "Authentication failed", permission: "Access denied",
  model_unavailable: "Model unavailable", invalid_request: "Request rejected",
  overloaded: "Provider at capacity", timeout: "Provider timed out", unknown: "Provider error",
};

export function ProviderFailureNotice({ failure, actions, children, className }: {
  failure: ProviderFailure; actions?: ReactNode; children?: ReactNode; className?: string;
}) {
  const { t: uiT } = useWorkturnTranslation();
  const provider = ({ anthropic: "Claude", openai: "OpenAI", antigravity: "Google Antigravity", google: "Google", sandbox: "Sandbox provider" } as Record<string, string>)[failure.provider] ?? failure.provider;
  return (
    <InlineBanner tone="danger" title={`${provider}: ${labels[failure.category]}`} actions={actions} className={className}>
      <div className="flex flex-col gap-2">
        <p className="whitespace-pre-wrap break-words">{failure.message}</p>
        <p className="text-xs text-muted-foreground">
          {/* Provider codes and HTTP statuses stay in the run's diagnostics, not in front of people. */}
          {failure.phase === "startup" ? uiT("messages.failedBeforeWorkStarted_a3e52b29a9") : uiT("messages.failedDuringWork_004bb0bd73")}
        </p>
        {failure.requestId && <p className="font-mono text-xs text-muted-foreground">{uiT("messages.request_3921a1e98f")}{" "}{failure.requestId}</p>}
        {children}
      </div>
    </InlineBanner>
  );
}
