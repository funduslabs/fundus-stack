import type { Meta, StoryObj } from "@storybook/react-vite";
import { Readout } from "./Readout.tsx";
import { StatusIndicator } from "./StatusIndicator.tsx";

const meta: Meta<typeof Readout> = {
  title: "Data display/Readout",
  component: Readout,
  args: { label: "Requests / s", value: "312", unit: "req/s" },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

export const Sizes: IStory = {
  render: () => (
    <div className="flex items-end gap-4">
      <Readout size="sm" label="Small" value="42" />
      <Readout size="md" label="Medium" value="1,204" />
      <Readout size="lg" label="Large" value="21,920" />
    </div>
  ),
};

export const LivePanel: IStory = {
  render: () => (
    <div className="grid w-[34rem] grid-cols-3 gap-4 rounded-xl border border-border bg-surface p-5 shadow-card">
      <Readout
        label="Requests / s"
        value="312"
        indicator={
          <StatusIndicator tone="success" isLive size="sm">
            <span className="sr-only">Live</span>
          </StatusIndicator>
        }
      />
      <Readout label="Open sessions" value="1,204" />
      <Readout label="p95" value="184" unit="ms" />
    </div>
  ),
};
