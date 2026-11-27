import type { Meta, StoryObj } from "@storybook/react-vite";
import { Readout } from "./Readout.tsx";
import { StatusIndicator } from "./StatusIndicator.tsx";

const meta = {
  title: "Data display/Readout",
  component: Readout,
  args: { label: "Requests / s", value: "312", unit: "req/s" },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
} satisfies Meta<typeof Readout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-end gap-4">
      <Readout size="sm" label="Small" value="42" />
      <Readout size="md" label="Medium" value="1,204" />
      <Readout size="lg" label="Large" value="21,920" />
    </div>
  ),
};

export const LivePanel: Story = {
  render: () => (
    <div className="panel-sheen grid w-[34rem] grid-cols-3 gap-4 rounded-xl border border-border bg-surface p-5 shadow-card">
      <Readout
        label="Requests / s"
        value="312"
        indicator={
          <StatusIndicator tone="success" live size="sm">
            <span className="sr-only">Live</span>
          </StatusIndicator>
        }
      />
      <Readout label="Open sessions" value="1,204" />
      <Readout label="p95" value="184" unit="ms" />
    </div>
  ),
};
