import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bell, Ellipsis, Filter, Plus, Settings } from "lucide-react";
import { IconButton } from "./IconButton.tsx";
import { Tooltip } from "./Tooltip.tsx";

const meta = {
  title: "Components/IconButton",
  component: IconButton,
  args: { label: "Settings", icon: <Settings /> },
  argTypes: {
    variant: { control: "inline-radio", options: ["primary", "secondary", "ghost", "danger"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <IconButton label="New" icon={<Plus />} variant="primary" />
      <IconButton label="Filter" icon={<Filter />} variant="secondary" />
      <IconButton label="Notifications" icon={<Bell />} />
      <IconButton label="More actions" icon={<Ellipsis />} size="sm" />
    </div>
  ),
};

export const WithTooltip: Story = {
  render: () => (
    <Tooltip content="Filter" shortcut={["F"]}>
      <IconButton label="Filter" icon={<Filter />} variant="secondary" />
    </Tooltip>
  ),
};

export const Loading: Story = { args: { loading: true, variant: "secondary" } };
