import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { Button } from "./Button.tsx";
import { Kbd } from "./Kbd.tsx";

const meta = {
  title: "Components/Button",
  component: Button,
  args: { children: "Create policy" },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["primary", "secondary", "ghost", "danger", "danger-ghost"],
    },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { variant: "primary" } };
export const Secondary: Story = { args: { variant: "secondary" } };
export const Ghost: Story = { args: { variant: "ghost" } };
export const Danger: Story = { args: { variant: "danger", children: "Revoke access" } };
export const DangerGhost: Story = { args: { variant: "danger-ghost", children: "Revoke" } };

export const Variants: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger">Danger</Button>
      <Button variant="danger-ghost">Danger ghost</Button>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
    </div>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <Button variant="primary">
        <Plus /> New server
      </Button>
      <Button>
        Continue <ArrowRight />
      </Button>
      <Button variant="danger">
        <Trash2 /> Delete
      </Button>
      <Button variant="ghost">
        Search <Kbd>/</Kbd>
      </Button>
    </div>
  ),
};

export const Loading: Story = { args: { variant: "primary", loading: true, children: "Saving" } };
export const Disabled: Story = { args: { disabled: true } };

export const AsLink: Story = {
  render: () => (
    <Button asChild variant="secondary">
      <a href="#docs">Read the docs</a>
    </Button>
  ),
};
