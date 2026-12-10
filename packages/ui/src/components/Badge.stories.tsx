import type { Meta, StoryObj } from "@storybook/react-vite";
import { ShieldCheck } from "lucide-react";
import { Badge } from "./Badge.tsx";

const meta = {
  title: "Components/Badge",
  component: Badge,
  args: { children: "Active", tone: "success", dot: true },
  argTypes: {
    tone: {
      control: "select",
      options: ["neutral", "data", "accent", "success", "warning", "danger", "info"],
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Tones: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge tone="neutral">Draft</Badge>
      <Badge tone="data">12 servers</Badge>
      <Badge tone="accent">New</Badge>
      <Badge tone="success">Approved</Badge>
      <Badge tone="warning">Pending review</Badge>
      <Badge tone="danger">Blocked</Badge>
      <Badge tone="info">Observe mode</Badge>
    </div>
  ),
};

export const StatusDots: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge tone="success" dot>
        Healthy
      </Badge>
      <Badge tone="warning" dot>
        Degraded
      </Badge>
      <Badge tone="danger" dot>
        Offline
      </Badge>
      <Badge tone="neutral" dot>
        Unknown
      </Badge>
    </div>
  ),
};

/** `animated`: active and invited ping, pending ticks, failed shakes. Off by default. */
export const AnimatedDots: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge tone="success" dot animated>
        Active
      </Badge>
      <Badge tone="info" dot animated>
        Invited
      </Badge>
      <Badge tone="warning" dot animated>
        Pending
      </Badge>
      <Badge tone="danger" dot animated>
        Failed
      </Badge>
      <Badge tone="neutral" dot animated>
        Deactivated
      </Badge>
    </div>
  ),
};

export const WithIcon: Story = {
  render: () => (
    <Badge tone="accent">
      <ShieldCheck /> SSO enforced
    </Badge>
  ),
};
