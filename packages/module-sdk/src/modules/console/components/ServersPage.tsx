import { Plus } from "lucide-react";
import { useState, type ChangeEvent, type JSX } from "react";
import { Button } from "../../components/components/Button.tsx";
import { Page, PageHeader } from "../../components/components/Page.tsx";
import { SERVERS } from "../constants/SERVERS.ts";
import type { INavigate } from "../interfaces/INavigate.ts";
import { useConsoleText } from "../hooks/useConsoleText.ts";
import type { IServersPageProps } from "../interfaces/IServersPageProps.ts";
import { filterServers } from "../services/filterServers.ts";
import { ServersTable } from "./ServersTable.tsx";
import { ServersToolbar } from "./ServersToolbar.tsx";

/**
 * The page of the example console that lists the MCP servers.
 *
 * @param props See {@link IServersPageProps}.
 * @returns The page.
 */
export function ServersPage({ onNavigate }: IServersPageProps): JSX.Element {
  const t = useConsoleText();
  const handleNavigate: INavigate = (target, serverId) => onNavigate(target, serverId);
  const [view, setView] = useState("all");
  const [query, setQuery] = useState("");

  function handleQueryChange(event: ChangeEvent<HTMLInputElement>): void {
    setQuery(event.target.value);
  }

  function handleViewChange(value: string): void {
    setView(value);
  }

  return (
    <Page>
      <PageHeader
        title={t("console.serversPage.servers")}
        description={t("console.serversPage.mcpServersWhoseToolsAgents")}
        actions={
          <Button variant="primary">
            <Plus /> {t("console.serversPage.connectServer")}
          </Button>
        }
      />
      <ServersToolbar
        query={query}
        view={view}
        onQueryChange={handleQueryChange}
        onViewChange={handleViewChange}
      />
      <ServersTable servers={filterServers(SERVERS, view, query)} onNavigate={handleNavigate} />
    </Page>
  );
}
