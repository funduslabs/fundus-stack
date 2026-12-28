import type { Meta, StoryObj } from "@storybook/react-vite";
import { Pencil, Trash2 } from "lucide-react";
import { RowContextMenu } from "./RowContextMenu.tsx";

const meta: Meta<typeof RowContextMenu> = {
  title: "Data display/RowContextMenu",
  component: RowContextMenu,
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** A right click or a long press on the row opens its actions. */
export const Default: IStory = {
  args: {
    actions: [
      { id: "edit", label: "Edit", icon: <Pencil />, onSelect: () => undefined },
      { id: "delete", label: "Delete", icon: <Trash2 />, variant: "danger", onSelect: () => undefined },
    ],
    children: <div className="max-w-sm rounded-md border border-border px-4 py-3 text-sm">Auditor</div>,
  },
};
