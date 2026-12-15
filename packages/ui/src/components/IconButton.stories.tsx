import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bell, Ellipsis, Filter, Plus, Settings } from "lucide-react";
import { IconButton } from "./IconButton.tsx";
import { Tooltip } from "./Tooltip.tsx";

const meta: Meta<typeof IconButton> = {
  title: "Components/IconButton",
  component: IconButton,
  args: { label: "Settings", icon: <Settings /> },
  argTypes: {
    variant: { control: "inline-radio", options: ["primary", "secondary", "ghost", "danger"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

export const Variants: IStory = {
  render: () => (
    <div className="flex items-center gap-2">
      <IconButton label="New" icon={<Plus />} variant="primary" />
      <IconButton label="Filter" icon={<Filter />} variant="secondary" />
      <IconButton label="Notifications" icon={<Bell />} />
      <IconButton label="More actions" icon={<Ellipsis />} size="sm" />
    </div>
  ),
};

export const WithTooltip: IStory = {
  render: () => (
    <Tooltip content="Filter" shortcut={["F"]}>
      <IconButton label="Filter" icon={<Filter />} variant="secondary" />
    </Tooltip>
  ),
};

export const Loading: IStory = { args: { isLoading: true, variant: "secondary" } };
