import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatusIndicator } from "./StatusIndicator.tsx";

const meta = {
  title: "Data display/StatusIndicator",
  component: StatusIndicator,
  args: { tone: "success", live: true, children: "Connected" },
  argTypes: {
    tone: {
      control: "select",
      options: ["neutral", "data", "accent", "success", "warning", "danger", "info"],
    },
  },
} satisfies Meta<typeof StatusIndicator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Tones: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <StatusIndicator tone="success" live>
        Gateway online
      </StatusIndicator>
      <StatusIndicator tone="data" live>
        Syncing members
      </StatusIndicator>
      <StatusIndicator tone="warning">Degraded latency</StatusIndicator>
      <StatusIndicator tone="danger">Server unreachable</StatusIndicator>
      <StatusIndicator tone="info">Observe mode</StatusIndicator>
      <StatusIndicator tone="neutral">Not connected</StatusIndicator>
    </div>
  ),
};

export const OnDark: Story = {
  render: () => (
    <div data-theme="dark" className="flex gap-6 rounded-xl bg-surface p-5 shadow-card">
      <StatusIndicator tone="success" live>
        Recording
      </StatusIndicator>
      <StatusIndicator tone="warning">2 waiting</StatusIndicator>
      <StatusIndicator tone="danger">1 failed</StatusIndicator>
    </div>
  ),
};
