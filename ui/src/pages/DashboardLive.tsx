import { useTranslation as useUiTranslation } from "@/i18n";
import { useEffect } from "react";
import { ArrowLeft, RadioTower } from "lucide-react";
import { Link } from "@/lib/router";
import { ActiveAgentsPanel } from "../components/ActiveAgentsPanel";
import { EmptyState } from "../components/EmptyState";
import { useBreadcrumbs } from "../context/BreadcrumbContext";
import { useCompany } from "../context/CompanyContext";

const DASHBOARD_LIVE_RUN_LIMIT = 50;

export function DashboardLive() {
  const { t: uiT } = useUiTranslation();
  const { selectedCompanyId, companies } = useCompany();
  const { setBreadcrumbs } = useBreadcrumbs();

  useEffect(() => {
    setBreadcrumbs([
      { label: "Dashboard", labelKey: "common.dashboard", href: "/dashboard" },
      { label: "Live runs", labelKey: "messages.liveRuns_905f1fefa6" },
    ]);
  }, [setBreadcrumbs]);

  if (!selectedCompanyId) {
    return (
      <EmptyState
        icon={RadioTower}
        message={companies.length === 0 ? uiT("messages.createAnOrganizationTo_dfd72377cc") : uiT("messages.selectAnOrganizationTo_1a5b4c52d3")}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />{uiT("common.dashboard")}</Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-normal text-foreground">{uiT("messages.liveAgentRuns_6663a17b69")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{uiT("messages.activeRunsFirstFollowed_e4351c0f70")}</p>
        </div>
        <div className="text-sm text-muted-foreground">{uiT("messages.showingUpTo_3cee7f3ff1")}{" "}{DASHBOARD_LIVE_RUN_LIMIT}</div>
      </div>

      <ActiveAgentsPanel
        companyId={selectedCompanyId}
        title={uiT("messages.activeRecent_29047d81c7")}
        minRunCount={DASHBOARD_LIVE_RUN_LIMIT}
        fetchLimit={DASHBOARD_LIVE_RUN_LIMIT}
        cardLimit={DASHBOARD_LIVE_RUN_LIMIT}
        emptyMessage={uiT("messages.noActiveOrRecent_ae4f00afad")}
        queryScope="dashboard-live"
        showMoreLink={false}
      />
    </div>
  );
}
