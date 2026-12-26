import type { JSX } from "react";
import { Card, CardContent, CardHeader } from "../../components/components/Card.tsx";
import { DescriptionList } from "../../components/components/DescriptionList.tsx";
import { Code } from "../../components/components/Code.tsx";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IServerConnectionCardProps } from "../interfaces/IServerConnectionCardProps.ts";

/**
 * How the gateway of the example console connects to a server.
 *
 * @param props See {@link IServerConnectionCardProps}.
 * @returns The card with the connection's details.
 */
export function ServerConnectionCard({ server }: IServerConnectionCardProps): JSX.Element {
  const t = useConsoleText();
  return (
    <Card>
      <CardHeader title={t("console.serverDetailPage.connection")} titleAs="h2" />
      <CardContent>
        <DescriptionList
          items={[
            { term: t("console.serverDetailPage.endpoint"), details: <Code>{server.url}</Code> },
            {
              term: t("console.serverDetailPage.transport"),
              details: t("console.serverDetailPage.streamableHttp"),
            },
            {
              term: t("console.serverDetailPage.authentication"),
              details: t("console.serverDetailPage.oauthPerUser"),
            },
            { term: t("console.serverDetailPage.owner"), details: server.owner },
            { term: t("console.serverDetailPage.lastSeen"), details: server.lastSeen },
            {
              term: t("console.serverDetailPage.tools"),
              details: t("console.serverDetailPage.toolCount", { tools: server.tools }),
            },
          ]}
        />
      </CardContent>
    </Card>
  );
}
