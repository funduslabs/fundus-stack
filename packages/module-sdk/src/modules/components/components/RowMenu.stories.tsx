import type { Meta, StoryObj } from "@storybook/react-vite";
import { Pencil, Trash2 } from "lucide-react";
import { RowMenu } from "./RowMenu.tsx";

const meta: Meta<typeof RowMenu> = {
  title: "Data display/RowMenu",
  component: RowMenu,
  args: {
    label: "Auditor",
    actions: [
      { id: "edit", label: "Edit", icon: <Pencil />, onSelect: () => undefined },
      { id: "delete", label: "Delete", icon: <Trash2 />, variant: "danger", onSelect: () => undefined },
    ],
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** The button opens the actions; a line sets the dangerous one apart. */
export const Default: IStory = {};

/** An action that is not possible now stays in the menu. */
export const WithDisabledAction: IStory = {
  args: {
    actions: [
      { id: "edit", label: "Edit", icon: <Pencil />, onSelect: () => undefined },
      { id: "delete", label: "Delete", icon: <Trash2 />, isDisabled: true, onSelect: () => undefined },
    ],
  },
};
