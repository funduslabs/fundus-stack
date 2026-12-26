import { ArrowRight } from "lucide-react";
import type { JSX } from "react";
import { Button } from "../../components/components/Button.tsx";
import { Page, PageHeader } from "../../components/components/Page.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IOverviewPageProps } from "../interfaces/IOverviewPageProps.ts";
import { GatewayCard } from "./GatewayCard.tsx";
import { ObserveModeAlert } from "./ObserveModeAlert.tsx";
import { OverviewStats } from "./OverviewStats.tsx";
import { PendingApprovalsCard } from "./PendingApprovalsCard.tsx";
import { RecentActivityCard } from "./RecentActivityCard.tsx";
import { ToolCallsCard } from "./ToolCallsCard.tsx";

/**
 * The overview page of the example console: what the agents did today and what needs attention.
 *
 * @param props See {@link IOverviewPageProps}.
 * @returns The page.
 */
export function OverviewPage({ onNavigate }: IOverviewPageProps): JSX.Element {
  const t = useConsoleText();
  function handleViewAuditLog(): void {
    onNavigate("audit");
  }
  function handleManageServers(): void {
    onNavigate("servers");
  }
  function handleReviewPolicies(): void {
    onNavigate("policies");
  }
  return (
    <Page>
      <PageHeader
        title={t("console.overviewPage.goodAfternoonAda")}
        description={t("console.overviewPage.hereIsWhatYourAgents")}
        actions={
          <>
            <Button onClick={handleViewAuditLog}>{t("console.overviewPage.viewAuditLog")}</Button>
            <Button variant="primary" onClick={handleManageServers}>
              {t("console.overviewPage.manageServers")} <ArrowRight />
            </Button>
          </>
        }
      />
      <ObserveModeAlert onReviewPolicies={handleReviewPolicies} />
      <GatewayCard />
      <OverviewStats />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <ToolCallsCard />
        <PendingApprovalsCard />
      </div>
      <RecentActivityCard />
    </Page>
  );
}
