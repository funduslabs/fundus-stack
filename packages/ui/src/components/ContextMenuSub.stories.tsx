import type { Meta, StoryObj } from "@storybook/react-vite";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "./ContextMenu.tsx";
import { ContextMenuSub, ContextMenuSubContent, ContextMenuSubTrigger } from "./ContextMenuSub.tsx";

const meta: Meta<typeof ContextMenuSub> = {
  title: "Overlays/ContextMenuSub",
  component: ContextMenuSub,
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** "Move to" opens a submenu beside the menu. */
export const Default: IStory = {
  render: () => (
    <ContextMenu>
      <ContextMenuTrigger className="grid h-40 w-80 place-items-center rounded-xl border border-dashed border-border-strong text-base text-fg-muted">
        Right-click here
      </ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuItem>Rename</ContextMenuItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
          <ContextMenuSubContent className="w-44">
            <ContextMenuItem>Production</ContextMenuItem>
            <ContextMenuItem>Staging</ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  ),
};
