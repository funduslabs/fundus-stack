import type { Meta, StoryObj } from "@storybook/react-vite";
import { Search, Server } from "lucide-react";
import { useMemo, useState } from "react";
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
  id: string;
  name: string;
  status: "healthy" | "degraded" | "offline";
  tools: number;
  owner: string;
  lastSeenMinutes: number;
}

const SERVERS = [
  {
    id: "srv_1",
    name: "github-production",
    status: "healthy",
    tools: 24,
    owner: "Ada Lovelace",
    lastSeenMinutes: 1,
  },
  { id: "srv_2", name: "warehouse", status: "degraded", tools: 6, owner: "Alan Turing", lastSeenMinutes: 4 },
  { id: "srv_3", name: "teams", status: "healthy", tools: 11, owner: "Grace Hopper", lastSeenMinutes: 2 },
  { id: "srv_4", name: "jira", status: "offline", tools: 18, owner: "Ken Thompson", lastSeenMinutes: 312 },
  {
    id: "srv_5",
    name: "confluence",
    status: "healthy",
    tools: 9,
    owner: "Barbara Liskov",
    lastSeenMinutes: 1,
  },
] as const satisfies Readonly<IMcpServer[]>;

const STATUS_TONE = { healthy: "success", degraded: "warning", offline: "danger" } as const;

const columns: IDataTableColumn<IMcpServer>[] = [
  {
    id: "name",
    header: "Name",
    isSortable: true,
    cell: (server) => <span className="font-medium">{server.name}</span>,
  },
  {
    id: "status",
    header: "Status",
    isSortable: true,
    cell: (server) => (
      <Badge tone={STATUS_TONE[server.status]} hasDot>
        {server.status[0]?.toUpperCase() + server.status.slice(1)}
      </Badge>
    ),
  },
  { id: "tools", header: "Tools", isSortable: true, align: "end", cell: (server) => server.tools },
  {
    id: "owner",
    header: "Owner",
    cell: (server) => (
      <span className="flex items-center gap-2 text-fg-muted">
        <Avatar name={server.owner} size="sm" /> {server.owner}
      </span>
    ),
  },
  {
    id: "lastSeen",
    header: "Last seen",
    isSortable: true,
    align: "end",
    cell: (server) => (
      <span className="text-fg-muted tabular-nums">
        {server.lastSeenMinutes < 60
          ? `${server.lastSeenMinutes} min ago`
          : `${Math.round(server.lastSeenMinutes / 60)} h ago`}
      </span>
    ),
  },
];

const sortValue: Record<string, (server: IMcpServer) => string | number> = {
  name: (server) => server.name,
  status: (server) => server.status,
  tools: (server) => server.tools,
  lastSeen: (server) => server.lastSeenMinutes,
};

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

export const Default: IStory = {
  render: function DefaultStory() {
    const [sort, setSort] = useState<IDataTableSort | null>({ columnId: "name", direction: "asc" });
    const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(["srv_2"]));
    // In a product, sorting usually happens on the server.
    const rows = useMemo(() => {
      if (!sort) return SERVERS;
      const value = sortValue[sort.columnId] ?? (() => 0);
      return SERVERS.toSorted((a, b) => {
        const order = value(a) < value(b) ? -1 : value(a) > value(b) ? 1 : 0;
        return sort.direction === "asc" ? order : -order;
      });
    }, [sort]);
    return (
      <DataTable
        caption="MCP servers"
        columns={columns}
        rows={rows}
        getRowId={(server) => server.id}
        getRowLabel={(server) => server.name}
        sort={sort}
        onSortChange={setSort}
        selectedRowIds={selected}
        onSelectedRowIdsChange={setSelected}
      />
    );
  },
};

/** The table's own texts (sorting, selection) follow the language of the page. */
export const InGerman: IStory = { ...Default, globals: { language: "de" } };

/** The search field sits on the left, the filters on the right. */
export const WithToolbar: IStory = {
  render: function Render() {
    const [status, setStatus] = useState<string[]>(["healthy"]);
    const [transport, setTransport] = useState<string[]>([]);
    return (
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
          <DataTableFilter
            groups={[
              {
                id: "status",
                label: "Status",
                options: [
                  { value: "healthy", label: "Healthy" },
                  { value: "degraded", label: "Degraded" },
                  { value: "down", label: "Down" },
                ],
                value: status,
                onValueChange: setStatus,
              },
              {
                id: "transport",
                label: "Transport",
                options: [
                  { value: "http", label: "Streamable HTTP" },
                  { value: "sse", label: "SSE" },
                ],
                value: transport,
                onValueChange: setTransport,
              },
            ]}
          />
        </DataTableToolbar>
        <DataTable caption="MCP servers" columns={columns} rows={SERVERS} getRowId={(server) => server.id} />
      </div>
    );
  },
};

export const Loading: IStory = {
  render: () => (
    <DataTable caption="MCP servers" columns={columns} rows={[]} getRowId={(server) => server.id} isLoading />
  ),
};

export const Empty: IStory = {
  render: () => (
    <DataTable
      caption="MCP servers"
      columns={columns}
      rows={[]}
      getRowId={(server) => server.id}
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
      ...columns.slice(0, 2),
      {
        id: "actions",
        header: "Actions",
        align: "end",
        cell: (server: IMcpServer) => (
          <Button size="sm" variant="ghost" aria-label={`Restart ${server.name}`}>
            Restart
          </Button>
        ),
      },
    ],
    rows: SERVERS.slice(0, 2),
    getRowId: (server: IMcpServer) => server.id,
    getRowLabel: (server: IMcpServer) => server.name,
    selectedRowIds: new Set(["srv_1"]),
    onSortChange: fn(),
    onSelectedRowIdsChange: fn(),
    onRowClick: fn(),
  },
};
