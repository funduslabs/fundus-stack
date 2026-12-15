import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatusIndicator } from "./StatusIndicator.tsx";

const meta: Meta<typeof StatusIndicator> = {
  title: "Data display/StatusIndicator",
  component: StatusIndicator,
  args: { tone: "success", isLive: true, children: "Connected" },
  argTypes: {
    tone: {
      control: "select",
      options: ["neutral", "data", "accent", "success", "warning", "danger", "info"],
    },
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

export const Tones: IStory = {
  render: () => (
    <div className="flex flex-col gap-3">
      <StatusIndicator tone="success" isLive>
        Gateway online
      </StatusIndicator>
      <StatusIndicator tone="data" isLive>
        Syncing members
      </StatusIndicator>
      <StatusIndicator tone="warning">Degraded latency</StatusIndicator>
      <StatusIndicator tone="danger">Server unreachable</StatusIndicator>
      <StatusIndicator tone="info">Observe mode</StatusIndicator>
      <StatusIndicator tone="neutral">Not connected</StatusIndicator>
    </div>
  ),
};

export const OnDark: IStory = {
  render: () => (
    <div data-theme="dark" className="flex gap-6 rounded-xl bg-surface p-5 shadow-card">
      <StatusIndicator tone="success" isLive>
        Recording
      </StatusIndicator>
      <StatusIndicator tone="warning">2 waiting</StatusIndicator>
      <StatusIndicator tone="danger">1 failed</StatusIndicator>
    </div>
  ),
};
