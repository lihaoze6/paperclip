import { useEffect } from "react";
import { useBreadcrumbs } from "../context/BreadcrumbContext";
import { NewAgentSetup } from "../components/new-agent/NewAgentSetup";

export function NewAgent() {
  const { setBreadcrumbs } = useBreadcrumbs();
  useEffect(() => {
    setBreadcrumbs([
      { label: "Agents", labelKey: "common.agents", href: "/agents" },
      { label: "New agent", labelKey: "common.newAgent" },
    ]);
  }, [setBreadcrumbs]);
  return <NewAgentSetup />;
}
