import type { Meta, StoryObj } from "@storybook/react-vite";
import { Copy, ExternalLink, Pencil, Trash2 } from "lucide-react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "./ContextMenu.tsx";

const meta = {
  title: "Overlays/ContextMenu",
  component: ContextMenu,
} satisfies Meta<typeof ContextMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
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
