import type { JSX } from "react";
import { Badge } from "../../components/components/Badge.tsx";
import { Page } from "../../components/components/Page.tsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/components/Tabs.tsx";
import { TOOLS } from "../constants/TOOLS.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IServerDetailPageProps } from "../interfaces/IServerDetailPageProps.ts";
import { ServerActivityTab } from "./ServerActivityTab.tsx";
import { ServerDetailHeader } from "./ServerDetailHeader.tsx";
import { ServerOverviewTab } from "./ServerOverviewTab.tsx";
import { ServerSettingsTab } from "./ServerSettingsTab.tsx";
import { ServerToolsTab } from "./ServerToolsTab.tsx";

/**
 * The page of one MCP server in the example console, with tabs for its overview, tools, activity and settings.
 *
 * @param props See {@link IServerDetailPageProps}.
 * @returns The page.
 */
export function ServerDetailPage({ server }: IServerDetailPageProps): JSX.Element {
  const t = useConsoleText();
  return (
    <Page>
      <ServerDetailHeader server={server} />
      <Tabs defaultValue="overview">
        <TabsList aria-label={t("console.serverDetailPage.serverSections")} className="mb-6">
          <TabsTrigger value="overview">{t("console.serverDetailPage.overview")}</TabsTrigger>
          <TabsTrigger value="tools">
            {t("console.serverDetailPage.tools")} <Badge>{TOOLS.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="activity">{t("console.serverDetailPage.activity")}</TabsTrigger>
          <TabsTrigger value="settings">{t("console.serverDetailPage.settings")}</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="pt-0">
          <ServerOverviewTab server={server} />
        </TabsContent>
        <TabsContent value="tools" className="pt-0">
          <ServerToolsTab server={server} />
        </TabsContent>
        <TabsContent value="activity" className="pt-0">
          <ServerActivityTab server={server} />
        </TabsContent>
        <TabsContent value="settings" className="pt-0">
          <ServerSettingsTab server={server} />
        </TabsContent>
      </Tabs>
    </Page>
  );
}
