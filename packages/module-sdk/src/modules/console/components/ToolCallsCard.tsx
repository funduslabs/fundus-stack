import type { JSX } from "react";
import { Card, CardContent, CardHeader } from "../../components/components/Card.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import { CallsChart } from "./CallsChart.tsx";

/**
 * The tool calls of the last 24 hours on the example console's overview page.
 *
 * @returns The card with the chart.
 */
export function ToolCallsCard(): JSX.Element {
  const t = useConsoleText();
  return (
    <Card>
      <CardHeader
        title={t("console.overviewPage.toolCalls")}
        description={t("console.overviewPage.allServersAllAgents")}
        titleAs="h2"
      />
      <CardContent>
        <CallsChart />
      </CardContent>
    </Card>
  );
}
