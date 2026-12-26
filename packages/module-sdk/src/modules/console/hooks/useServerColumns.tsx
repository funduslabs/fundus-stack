// Column `cell` functions are render callbacks, not components.
/* oxlint-disable react/no-unstable-nested-components */
import type { IDataTableColumn } from "../../components/interfaces/IDataTableColumn.ts";
import { ServerActionsMenu } from "../components/ServerActionsMenu.tsx";
import { ServerNameCell } from "../components/ServerNameCell.tsx";
import { ServerOwnerCell } from "../components/ServerOwnerCell.tsx";
import { ServerStatusBadge } from "../components/ServerStatusBadge.tsx";
import type { IMcpServer } from "../interfaces/IMcpServer.ts";
import type { INavigate } from "../interfaces/INavigate.ts";
import { useConsoleText } from "./useConsoleText.ts";

/** The columns of the server list with figures: tools, calls today and last seen. */
function figureColumns(t: ReturnType<typeof useConsoleText>): readonly IDataTableColumn<IMcpServer>[] {
  return [
    {
      id: "tools",
      header: t("console.serversPage.tools"),
      isSortable: true,
      align: "end",
      cell: (server) => server.tools,
    },
    {
      id: "calls",
      header: t("console.serversPage.callsToday"),
      isSortable: true,
      align: "end",
      cell: (server) => <span className="tabular-nums">{server.calls.toLocaleString("en")}</span>,
    },
    {
      id: "lastSeen",
      header: t("console.serversPage.lastSeen"),
      align: "end",
      cell: (server) => <span className="text-fg-muted">{server.lastSeen}</span>,
    },
  ];
}

/**
 * The columns of the example console's table of servers.
 *
 * @param onNavigate Opens a page of the console.
 * @returns The columns.
 */
export function useServerColumns(onNavigate: INavigate): readonly IDataTableColumn<IMcpServer>[] {
  const t = useConsoleText();
  const handleNavigate: INavigate = (target, serverId) => onNavigate(target, serverId);
  return [
    {
      id: "name",
      header: t("console.serversPage.name"),
      isSortable: true,
      cell: (server) => <ServerNameCell server={server} onNavigate={handleNavigate} />,
    },
    {
      id: "status",
      header: t("console.serversPage.status"),
      isSortable: true,
      cell: (server) => <ServerStatusBadge status={server.status} />,
    },
    ...figureColumns(t),
    {
      id: "owner",
      header: t("console.serversPage.owner"),
      cell: (server) => <ServerOwnerCell owner={server.owner} />,
    },
    {
      id: "actions",
      header: <span className="sr-only">{t("console.serversPage.actions")}</span>,
      align: "end",
      width: "3rem",
      cell: (server) => <ServerActionsMenu server={server} onNavigate={handleNavigate} />,
    },
  ];
}
