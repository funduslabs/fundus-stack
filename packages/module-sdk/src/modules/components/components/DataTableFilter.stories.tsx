import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { fn } from "storybook/test";
import { DataTableFilter } from "./DataTableFilter.tsx";

const STATUS_OPTIONS = [
  { value: "healthy", label: "Healthy" },
  { value: "degraded", label: "Degraded" },
  { value: "down", label: "Down" },
] as const;

const meta: Meta<typeof DataTableFilter> = {
  title: "Data display/DataTableFilter",
  component: DataTableFilter,
  args: {
    groups: [{ id: "status", label: "Status", options: STATUS_OPTIONS, value: [], onValueChange: fn() }],
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** No filter is set yet. */
export const Default: IStory = {};

/** Two values of a group are set: its chip lists them and removes the filter. */
export const Filtering: IStory = {
  args: {
    groups: [
      {
        id: "status",
        label: "Status",
        options: STATUS_OPTIONS,
        value: ["healthy", "degraded"],
        onValueChange: fn(),
      },
    ],
  },
};

/** Owns its state, as a page would: picking values keeps the menu open. */
export const Interactive: IStory = {
  render: function Render() {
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
          {
            id: "status",
            label: "Status",
            options: STATUS_OPTIONS,
            value: status,
            onValueChange: handleStatusChange,
          },
          {
            id: "transport",
            label: "Transport",
            options: [
              { value: "http", label: "Streamable HTTP" },
              { value: "sse", label: "SSE" },
            ],
            value: transport,
            onValueChange: handleTransportChange,
          },
        ]}
      />
    );
  },
};
