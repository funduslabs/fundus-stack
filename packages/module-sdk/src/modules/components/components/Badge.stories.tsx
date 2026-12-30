import type { Meta, StoryObj } from "@storybook/react-vite";
import { ShieldCheck } from "lucide-react";
import { Badge } from "./Badge.tsx";

const meta: Meta<typeof Badge> = {
  title: "Components/Badge",
  component: Badge,
  args: { children: "Active", tone: "success", hasDot: true },
  argTypes: {
    tone: {
      control: "select",
      options: ["neutral", "data", "accent", "success", "warning", "danger", "info", "external"],
    },
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

export const Tones: IStory = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge tone="neutral">Draft</Badge>
      <Badge tone="data">12 servers</Badge>
      <Badge tone="accent">New</Badge>
      <Badge tone="success">Approved</Badge>
      <Badge tone="warning">Pending review</Badge>
      <Badge tone="danger">Blocked</Badge>
      <Badge tone="info">Observe mode</Badge>
      <Badge tone="external">Synced</Badge>
    </div>
  ),
};

export const StatusDots: IStory = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge tone="success" hasDot>
        Healthy
      </Badge>
      <Badge tone="warning" hasDot>
        Degraded
      </Badge>
      <Badge tone="danger" hasDot>
        Offline
      </Badge>
      <Badge tone="neutral" hasDot>
        Unknown
      </Badge>
    </div>
  ),
};

/** `animated`: active and invited ping, pending ticks, failed shakes. Off by default. */
export const AnimatedDots: IStory = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge tone="success" hasDot isAnimated>
        Active
      </Badge>
      <Badge tone="info" hasDot isAnimated>
        Invited
      </Badge>
      <Badge tone="warning" hasDot isAnimated>
        Pending
      </Badge>
      <Badge tone="danger" hasDot isAnimated>
        Failed
      </Badge>
      <Badge tone="neutral" hasDot isAnimated>
        Deactivated
      </Badge>
    </div>
  ),
};

export const WithIcon: IStory = {
  render: () => (
    <Badge tone="accent">
      <ShieldCheck /> SSO enforced
    </Badge>
  ),
};
