import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { Button } from "./Button.tsx";
import { Kbd } from "./Kbd.tsx";

const meta: Meta<typeof Button> = {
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
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Primary: IStory = { args: { variant: "primary" } };
export const Secondary: IStory = { args: { variant: "secondary" } };
export const Ghost: IStory = { args: { variant: "ghost" } };
export const Danger: IStory = { args: { variant: "danger", children: "Revoke access" } };
export const DangerGhost: IStory = { args: { variant: "danger-ghost", children: "Revoke" } };

export const Variants: IStory = {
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

export const Sizes: IStory = {
  render: () => (
    <div className="flex items-center gap-2">
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
    </div>
  ),
};

export const WithIcons: IStory = {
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

export const Loading: IStory = { args: { variant: "primary", isLoading: true, children: "Saving" } };
export const Disabled: IStory = { args: { disabled: true } };

export const AsLink: IStory = {
  render: () => (
    <Button asChild variant="secondary">
      <a href="#docs">Read the docs</a>
    </Button>
  ),
};
