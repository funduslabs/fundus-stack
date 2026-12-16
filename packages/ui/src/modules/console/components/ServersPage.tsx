import { useConsoleText } from "../hooks/useConsoleText.ts";
// Column `cell` functions are render callbacks, not components.
/* oxlint-disable react/no-unstable-nested-components */
import { Ellipsis, ListFilter, Plus, Search } from "lucide-react";
import { useState, type JSX } from "react";
import { Avatar } from "../../../components/Avatar.tsx";
import { Badge } from "../../../components/Badge.tsx";
import { Button } from "../../../components/Button.tsx";
import { Card } from "../../../components/Card.tsx";
import { DataTable } from "../../../components/DataTable.tsx";
import { DataTableToolbar } from "../../../components/DataTableToolbar.tsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../../components/DropdownMenu.tsx";
import { IconButton } from "../../../components/IconButton.tsx";
import { Input } from "../../../components/Input.tsx";
import { Page, PageHeader } from "../../../components/Page.tsx";
import { SegmentedControl, SegmentedControlItem } from "../../../components/SegmentedControl.tsx";
import type { IDataTableColumn } from "../../../interfaces/IDataTableColumn.ts";
import type { IDataTableSort } from "../../../interfaces/IDataTableSort.ts";
import { toast } from "../../../services/toast.ts";
import { servers, statusLabel, statusTone, type McpServer } from "../constants/data.ts";
import type { Navigate } from "./Console.tsx";

export function ServersPage({ navigate }: { navigate: Navigate }): JSX.Element {
  const t = useConsoleText();
  const [selection, setSelection] = useState<ReadonlySet<string>>(new Set());
  const [sort, setSort] = useState<IDataTableSort | null>(null);
  const [view, setView] = useState("all");
  const [query, setQuery] = useState("");

  const rows = servers
    .filter((server) => view === "all" || server.status !== "healthy")
    .filter((server) => server.name.includes(query.toLowerCase()))
    .toSorted((a, b) => {
      if (!sort) return 0;
      const key = sort.columnId as keyof McpServer;
      const order = a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0;
      return sort.direction === "asc" ? order : -order;
    });

  const columns: IDataTableColumn<McpServer>[] = [
    {
      id: "name",
      header: "Name",
      isSortable: true,
      cell: (server) => (
        <div className="flex flex-col">
          <button
            type="button"
            className="self-start rounded-xs font-medium hover:underline focus-ring"
            onClick={() => navigate("server", server.id)}
          >
            {server.name}
          </button>
          <span className="font-mono text-xs text-fg-muted">{server.id}</span>
        </div>
      ),
    },
    {
      id: "status",
      header: "Status",
      isSortable: true,
      cell: (server) => (
        <Badge tone={statusTone[server.status]} hasDot>
          {statusLabel[server.status]}
        </Badge>
      ),
    },
    { id: "tools", header: "Tools", isSortable: true, align: "end", cell: (server) => server.tools },
    {
      id: "calls",
      header: "Calls today",
      isSortable: true,
      align: "end",
      cell: (server) => <span className="tabular-nums">{server.calls.toLocaleString("en")}</span>,
    },
    {
      id: "owner",
      header: "Owner",
      cell: (server) => (
        <span className="flex items-center gap-2 text-fg-muted">
          <Avatar name={server.owner} size="sm" />
          {server.owner}
        </span>
      ),
    },
    {
      id: "lastSeen",
      header: "Last seen",
      align: "end",
      cell: (server) => <span className="text-fg-muted">{server.lastSeen}</span>,
    },
    {
      id: "actions",
      header: <span className="sr-only">{t("console.serversPage.actions")}</span>,
      align: "end",
      width: "3rem",
      cell: (server) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton
              label={t("console.serversPage.actionsFor", { server: server.name })}
              icon={<Ellipsis />}
              size="sm"
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => navigate("server", server.id)}>
              {t("console.serversPage.open")}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => toast(`${server.name} disabled`)}>
              {t("console.serversPage.disable")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="danger"
              onSelect={() => toast(`${server.name} removed`, { variant: "error" })}
            >
              {t("console.serversPage.remove")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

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
      <DataTableToolbar
        search={
          <Input
            size="sm"
            leading={<Search />}
            placeholder={t("console.serversPage.filterByName")}
            aria-label={t("console.serversPage.filterByName")}
            className="w-56"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        }
      >
        <SegmentedControl
          aria-label={t("console.serversPage.filterServers")}
          size="sm"
          value={view}
          onValueChange={setView}
        >
          <SegmentedControlItem value="all">{t("console.serversPage.all")}</SegmentedControlItem>
          <SegmentedControlItem value="attention">
            {t("console.serversPage.needsAttention")}
          </SegmentedControlItem>
        </SegmentedControl>
        <Button size="sm" variant="ghost">
          <ListFilter /> {t("console.serversPage.display")}
        </Button>
      </DataTableToolbar>
      <Card>
        {selection.size > 0 && (
          <div className="flex items-center gap-2 border-b border-border-subtle bg-accent-subtle px-5 py-2 text-sm">
            <span className="font-medium text-accent-fg">
              {selection.size} {t("console.serversPage.selected")}
            </span>
            <Button size="sm" variant="ghost" className="ml-auto" onClick={() => setSelection(new Set())}>
              {t("console.serversPage.clear")}
            </Button>
            <Button size="sm" variant="danger">
              {t("console.serversPage.disable")}
            </Button>
          </div>
        )}
        <DataTable
          caption={t("console.serversPage.mcpServers")}
          columns={columns}
          rows={rows}
          getRowId={(server) => server.id}
          onRowClick={(server) => navigate("server", server.id)}
          getRowLabel={(server) => server.name}
          sort={sort}
          onSortChange={setSort}
          selectedRowIds={selection}
          onSelectedRowIdsChange={setSelection}
        />
      </Card>
    </Page>
  );
}
