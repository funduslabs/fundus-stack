import type { JSX } from "react";
import { Card, CardContent, CardHeader } from "../../components/components/Card.tsx";
import { Timeline } from "../../components/components/Timeline.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import { useOverviewActivity } from "../hooks/useOverviewActivity.tsx";

/**
 * The recent activity of the tenant on the example console's overview page.
 *
 * @returns The card with the timeline.
 */
export function RecentActivityCard(): JSX.Element {
  const t = useConsoleText();
  const items = useOverviewActivity();
  return (
    <Card className="mt-4">
      <CardHeader title={t("console.overviewPage.recentActivity")} titleAs="h2" />
      <CardContent>
        <Timeline items={items} />
      </CardContent>
    </Card>
  );
}
