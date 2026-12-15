import type { Meta, StoryObj } from "@storybook/react-vite";
import { Search, Server } from "lucide-react";
import { type JSX, type ReactNode, useState } from "react";
import { fn } from "storybook/test";
import type { IDataTableColumn } from "../interfaces/IDataTableColumn.ts";
import type { IDataTableSort } from "../interfaces/IDataTableSort.ts";
import { Avatar } from "./Avatar.tsx";
import { Badge } from "./Badge.tsx";
import { Button } from "./Button.tsx";
import { DataTable, DataTableToolbar } from "./DataTable.tsx";
import { DataTableFilter } from "./DataTableFilter.tsx";
import { EmptyState } from "./EmptyState.tsx";
import { Input } from "./Input.tsx";

interface IMcpServer {
  readonly id: string;
  readonly name: string;
  readonly status: "healthy" | "degraded" | "offline";
  readonly tools: number;
  readonly owner: string;
  /** Minutes since the server was last seen. */
  readonly lastSeen: number;
}

const SERVERS = [
  { id: "srv_1", name: "github-production", status: "healthy", tools: 24, owner: "Ada Lovelace", lastSeen: 1 },
  { id: "srv_2", name: "warehouse", status: "degraded", tools: 6, owner: "Alan Turing", lastSeen: 4 },
  { id: "srv_3", name: "teams", status: "healthy", tools: 11, owner: "Grace Hopper", lastSeen: 2 },
  { id: "srv_4", name: "jira", status: "offline", tools: 18, owner: "Ken Thompson", lastSeen: 312 },
  { id: "srv_5", name: "confluence", status: "healthy", tools: 9, owner: "Barbara Liskov", lastSeen: 1 },
] as const satisfies Readonly<IMcpServer[]>;

const STATUS_TONE = { healthy: "success", degraded: "warning", offline: "danger" } as const;

const serverName = (server: IMcpServer): string => server.name;
const serverId = (server: IMcpServer): string => server.id;
const restartCell = (server: IMcpServer): ReactNode => (
  <Button size="sm" variant="ghost" aria-label={`Restart ${server.name}`}>
    Restart
  </Button>
);
const nameCell = (server: IMcpServer): ReactNode => <span className="font-medium">{server.name}</span>;
const statusCell = (server: IMcpServer): ReactNode => (
  <Badge tone={STATUS_TONE[server.status]} hasDot>
    {server.status[0]?.toUpperCase() + server.status.slice(1)}
  </Badge>
);
const ownerCell = (server: IMcpServer): ReactNode => (
  <span className="flex items-center gap-2 text-fg-muted">
    <Avatar name={server.owner} size="sm" /> {server.owner}
  </span>
);
const lastSeenCell = (server: IMcpServer): ReactNode => (
  <span className="text-fg-muted tabular-nums">
    {server.lastSeen < 60 ? `${server.lastSeen} min ago` : `${Math.round(server.lastSeen / 60)} h ago`}
  </span>
);

function columns(): readonly IDataTableColumn<IMcpServer>[] {
  return [
    { id: "name", header: "Name", isSortable: true, cell: nameCell },
    { id: "status", header: "Status", isSortable: true, cell: statusCell },
    { id: "tools", header: "Tools", isSortable: true, align: "end", cell: (server) => server.tools },
    { id: "owner", header: "Owner", cell: ownerCell },
    { id: "lastSeen", header: "Last seen", isSortable: true, align: "end", cell: lastSeenCell },
  ];
}

function sortValue(server: IMcpServer, id: string): string | number {
  const isSortable = id === "name" || id === "status" || id === "tools" || id === "lastSeen";
  return isSortable ? server[id] : 0;
}

// In a product, sorting usually happens on the server.
function sortServers(sort: IDataTableSort | null): readonly IMcpServer[] {
  if (!sort) return SERVERS;
  return SERVERS.toSorted((a, b) => {
    const [valueA, valueB] = [sortValue(a, sort.columnId), sortValue(b, sort.columnId)];
    const order = valueA < valueB ? -1 : valueA > valueB ? 1 : 0;
    return sort.direction === "asc" ? order : -order;
  });
}

const meta: Meta = {
  title: "Data display/DataTable",
  component: DataTable,
  decorators: [
    (Story) => (
      <div className="w-[48rem] rounded-xl border border-border bg-surface shadow-card">{Story()}</div>
    ),
  ],
};

export default meta;
type IStory = StoryObj;

function SortableTable(): JSX.Element {
  const [sort, setSort] = useState<IDataTableSort | null>({ columnId: "name", direction: "asc" });
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(["warehouse"]));
  function handleSortChange(nextSort: IDataTableSort | null): void {
    setSort(nextSort);
  }
  function handleSelectedRowIdsChange(ids: Set<string>): void {
    setSelected(ids);
  }
  return (
    <DataTable
      caption="MCP servers"
      columns={columns()}
      rows={sortServers(sort)}
      getRowId={serverName}
      sort={sort}
      onSortChange={handleSortChange}
      selectedRowIds={selected}
      onSelectedRowIdsChange={handleSelectedRowIdsChange}
    />
  );
}

export const Default: IStory = { render: () => <SortableTable /> };

/** The table's own texts (sorting, selection) follow the language of the page. */
export const InGerman: IStory = { ...Default, globals: { language: "de" } };

const STATUS_GROUP = {
  id: "status",
  label: "Status",
  options: [
    { value: "healthy", label: "Healthy" },
    { value: "degraded", label: "Degraded" },
    { value: "down", label: "Down" },
  ],
} as const;
const TRANSPORT_GROUP = {
  id: "transport",
  label: "Transport",
  options: [
    { value: "http", label: "Streamable HTTP" },
    { value: "sse", label: "SSE" },
  ],
} as const;

function ServerFilter(): JSX.Element {
  const [status, setStatus] = useState<readonly string[]>(["healthy"]);
  const [transport, setTransport] = useState<readonly string[]>([]);
  function handleStatusChange(value: readonly string[]): void {
    setStatus(value);
  }
  function handleTransportChange(value: readonly string[]): void {
    setTransport(value);
  }
  return (
    <DataTableFilter
      groups={[
        { ...STATUS_GROUP, value: status, onValueChange: handleStatusChange },
        { ...TRANSPORT_GROUP, value: transport, onValueChange: handleTransportChange },
      ]}
    />
  );
}

/** The search field sits on the left, the filters on the right. */
export const WithToolbar: IStory = {
  render: () => (
    <div>
      <DataTableToolbar
        search={
          <Input
            type="search"
            leading={<Search />}
            aria-label="Search servers"
            placeholder="Search servers"
            className="w-full sm:w-sm"
          />
        }
      >
        <ServerFilter />
      </DataTableToolbar>
      <DataTable caption="MCP servers" columns={columns()} rows={SERVERS} getRowId={serverName} />
    </div>
  ),
};

export const Loading: IStory = {
  render: () => (
    <DataTable caption="MCP servers" columns={columns()} rows={[]} getRowId={serverName} isLoading />
  ),
};

export const Empty: IStory = {
  render: () => (
    <DataTable
      caption="MCP servers"
      columns={columns()}
      rows={[]}
      getRowId={serverName}
      emptyState={
        <EmptyState
          icon={<Server />}
          title="No servers yet"
          description="Connect an MCP server to make its tools available to agents."
          actions={<Button variant="primary">Connect server</Button>}
          className="py-6"
        />
      }
    />
  ),
};

/**
 * Controlled by its host: sorting, selection and opening a row go to the
 * callbacks, and a click on a control in a row does not open the row.
 */
export const Controlled: IStory = {
  args: {
    caption: "MCP servers",
    columns: [
      ...columns().slice(0, 2),
      { id: "actions", header: "Actions", align: "end", cell: restartCell },
    ],
    rows: SERVERS.slice(0, 2),
    getRowId: serverId,
    getRowLabel: serverName,
    selectedRowIds: new Set(["srv_1"]),
    onSortChange: fn(),
    onSelectedRowIdsChange: fn(),
    onRowClick: fn(),
  },
};
