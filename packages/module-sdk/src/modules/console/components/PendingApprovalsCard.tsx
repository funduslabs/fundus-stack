import type { JSX } from "react";
import { Badge } from "../../components/components/Badge.tsx";
import { Card, CardContent, CardHeader } from "../../components/components/Card.tsx";
import { APPROVALS } from "../constants/APPROVALS.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import { ApprovalRow } from "./ApprovalRow.tsx";

/**
 * The requests that wait for approval on the example console's overview page.
 *
 * @returns The card with one row per request.
 */
export function PendingApprovalsCard(): JSX.Element {
  const t = useConsoleText();
  return (
    <Card>
      <CardHeader
        title={t("console.overviewPage.pendingApprovals")}
        description={t("console.overviewPage.requestsWaitingForYou")}
        titleAs="h2"
        actions={<Badge tone="data">{APPROVALS.length}</Badge>}
      />
      <CardContent className="flex flex-col divide-y divide-border-subtle">
        {APPROVALS.map((approval) => (
          <ApprovalRow key={approval.id} approval={approval} />
        ))}
      </CardContent>
    </Card>
  );
}
