import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bell, Plus, Search } from "lucide-react";
import { Button } from "./Button.tsx";
import { IconButton } from "./IconButton.tsx";
import { Tooltip } from "./Tooltip.tsx";

const meta = {
  title: "Overlays/Tooltip",
  component: Tooltip,
  args: { content: "Create server", children: <Button variant="primary">Hover me</Button> },
  argTypes: { side: { control: "inline-radio", options: ["top", "right", "bottom", "left"] } },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithShortcut: Story = {
  render: () => (
    <div className="flex items-center gap-1">
      <Tooltip content="Create" shortcut={["C"]}>
        <IconButton label="Create" icon={<Plus />} />
      </Tooltip>
      <Tooltip content="Search" shortcut={["⌘", "K"]}>
        <IconButton label="Search" icon={<Search />} />
      </Tooltip>
      <Tooltip content="Notifications" shortcut={["G", "N"]}>
        <IconButton label="Notifications" icon={<Bell />} />
      </Tooltip>
    </div>
  ),
};

export const Open: Story = {
  tags: ["!autodocs"],
  args: { defaultOpen: true, content: "Copy link", shortcut: ["⌘", "L"], side: "bottom" },
};
