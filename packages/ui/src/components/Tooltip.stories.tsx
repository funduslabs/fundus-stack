import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bell, Plus, Search } from "lucide-react";
import { Button } from "./Button.tsx";
import { IconButton } from "./IconButton.tsx";
import { Tooltip, TooltipProvider } from "./Tooltip.tsx";

const meta: Meta<typeof Tooltip> = {
  title: "Overlays/Tooltip",
  component: Tooltip,
  args: { content: "Create server", children: <Button variant="primary">Hover me</Button> },
  argTypes: { side: { control: "inline-radio", options: ["top", "right", "bottom", "left"] } },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

export const WithShortcut: IStory = {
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

export const Open: IStory = {
  tags: ["!autodocs"],
  args: { defaultOpen: true, content: "Copy link", shortcut: ["⌘", "L"], side: "bottom" },
};

/**
 * The app renders one `TooltipProvider` at its root; it sets the delay
 * before the first tooltip opens, after which the next opens at once.
 */
export const WithProvider: IStory = {
  render: () => (
    <TooltipProvider delayDuration={0}>
      <div className="flex items-center gap-1">
        <Tooltip content="Create">
          <IconButton label="Create" icon={<Plus />} />
        </Tooltip>
        <Tooltip content="Search">
          <IconButton label="Search" icon={<Search />} />
        </Tooltip>
      </div>
    </TooltipProvider>
  ),
};
