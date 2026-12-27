import type { JSX } from "react";
import { Card, CardContent, CardHeader } from "../../components/components/Card.tsx";
import { Readout } from "../../components/components/Readout.tsx";
import { StatusIndicator } from "../../components/components/StatusIndicator.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";

/**
 * The live state of the gateway on the example console's overview page.
 *
 * @returns The card with the gateway's readouts.
 */
export function GatewayCard(): JSX.Element {
  const t = useConsoleText();
  return (
    <Card className="mb-6">
      <CardHeader
        title={t("console.overviewPage.gateway")}
        description={t("console.overviewPage.euCentral13Nodes")}
        titleAs="h2"
        actions={
          <StatusIndicator tone="success" isLive>
            {t("console.overviewPage.online")}
          </StatusIndicator>
        }
      />
      <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Readout label={t("console.overviewPage.requestsS")} value="312" />
        <Readout label={t("console.overviewPage.openSessions")} value="1,204" />
        <Readout
          label={t("console.overviewPage.gatewayOverhead")}
          value="9"
          unit={t("console.overviewPage.ms")}
        />
        <Readout label={t("console.overviewPage.uptime")} value="41d 07:12" />
      </CardContent>
    </Card>
  );
}
