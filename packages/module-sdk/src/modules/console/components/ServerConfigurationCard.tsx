import type { JSX } from "react";
import { Card, CardContent, CardHeader } from "../../components/components/Card.tsx";
import { CodeBlock } from "../../components/components/CodeBlock.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IServerConfigurationCardProps } from "../interfaces/IServerConfigurationCardProps.ts";

/**
 * A server's configuration as the gateway of the example console stores it.
 *
 * @param props See {@link IServerConfigurationCardProps}.
 * @returns The card with the configuration as JSON.
 */
export function ServerConfigurationCard({ server }: IServerConfigurationCardProps): JSX.Element {
  const t = useConsoleText();
  const config = JSON.stringify(
    {
      name: server.name,
      transport: "streamable-http",
      url: server.url,
      auth: { type: "oauth2", flow: "authorization_code", scopes: ["repo:read", "pull_requests:write"] },
      limits: { requestsPerMinute: 600, timeoutMs: 30_000 },
      tenantId: "ten_acme",
    },
    null,
    2,
  );
  return (
    <Card className="mt-4">
      <CardHeader
        title={t("console.serverDetailPage.configuration")}
        description={t("console.serverDetailPage.asStoredByTheGateway")}
        titleAs="h2"
      />
      <CardContent>
        <CodeBlock code={config} copyLabel={t("console.serverDetailPage.copyConfiguration")} />
      </CardContent>
    </Card>
  );
}
