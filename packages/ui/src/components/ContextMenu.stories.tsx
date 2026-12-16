import type { Meta, StoryObj } from "@storybook/react-vite";
import { Copy, ExternalLink, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "./ContextMenu.tsx";
import { ContextMenuSub, ContextMenuSubContent, ContextMenuSubTrigger } from "./ContextMenuSub.tsx";

const meta: Meta<typeof ContextMenu> = {
  title: "Overlays/ContextMenu",
  component: ContextMenu,
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {
  render: () => (
    <ContextMenu>
      <ContextMenuTrigger className="grid h-40 w-80 place-items-center rounded-xl border border-dashed border-border-strong text-base text-fg-muted">
        Right-click here
      </ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuItem shortcut="↵">
          <ExternalLink /> Open
        </ContextMenuItem>
        <ContextMenuItem shortcut="E">
          <Pencil /> Rename
        </ContextMenuItem>
        <ContextMenuItem shortcut="⌘C">
          <Copy /> Copy ID
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="danger">
          <Trash2 /> Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
};

/** Checkbox and radio items under labels, and a submenu. */
export const CheckboxesRadiosAndSubmenu: IStory = {
  render: function ViewOptions() {
    const [isOwnerShown, setOwnerShown] = useState(true);
    const [grouping, setGrouping] = useState("status");
    function handleOwnerChange(isChecked: boolean): void {
      setOwnerShown(isChecked);
    }
    function handleGroupingChange(value: string): void {
      setGrouping(value);
    }
    return (
      <ContextMenu>
        <ContextMenuTrigger className="grid h-40 w-80 place-items-center rounded-xl border border-dashed border-border-strong text-base text-fg-muted">
          Right-click here
        </ContextMenuTrigger>
        <ContextMenuContent className="w-52">
          <ContextMenuGroup>
            <ContextMenuLabel>Columns</ContextMenuLabel>
            <ContextMenuCheckboxItem checked={isOwnerShown} onCheckedChange={handleOwnerChange}>
              Owner
            </ContextMenuCheckboxItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuLabel>Group by</ContextMenuLabel>
          <ContextMenuRadioGroup value={grouping} onValueChange={handleGroupingChange}>
            <ContextMenuRadioItem value="status">Status</ContextMenuRadioItem>
            <ContextMenuRadioItem value="owner">Owner</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
          <ContextMenuSeparator />
          <ContextMenuSub>
            <ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
            <ContextMenuSubContent className="w-44">
              <ContextMenuItem>Production</ContextMenuItem>
              <ContextMenuItem>Staging</ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </ContextMenu>
    );
  },
};
