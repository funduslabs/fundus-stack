import type { Meta, StoryObj } from "@storybook/react-vite";
import { Search } from "lucide-react";
import { type JSX, useState } from "react";
import { DataTableFilter } from "./DataTableFilter.tsx";
import { DataTable } from "./DataTable.tsx";
import { DataTableToolbar } from "./DataTableToolbar.tsx";
import { Input } from "./Input.tsx";

const meta: Meta<typeof DataTableToolbar> = {
  title: "Data display/DataTableToolbar",
  component: DataTableToolbar,
};

export default meta;
type IStory = StoryObj<typeof meta>;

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
export const Default: IStory = {
  render: () => (
    <div className="w-[48rem]">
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
    </div>
  ),
};

/** Above a table, whose header sticks below the toolbar; on narrow screens the table scrolls sideways instead. */
export const AboveTable: IStory = {
  render: () => (
    <div className="w-full max-w-[48rem]">
      <DataTableToolbar search={<Input type="search" aria-label="Search servers" />} />
      <DataTable
        caption="Servers"
        columns={[{ id: "name", header: "Name", cell: (row) => row.name }]}
        rows={[{ name: "github" }, { name: "jira" }]}
        getRowId={(row) => row.name}
      />
    </div>
  ),
};
