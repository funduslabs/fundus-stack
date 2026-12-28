import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SafeDeleteDialog } from "./SafeDeleteDialog.tsx";

const meta: Meta<typeof SafeDeleteDialog> = {
  title: "Overlays/SafeDeleteDialog",
  component: SafeDeleteDialog,
  tags: ["!autodocs"],
  args: {
    open: true,
    onOpenChange: fn(),
    onConfirm: fn(),
    title: "Delete Auditor?",
    description: "Everyone who holds this role loses its permissions.",
    word: "Auditor",
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const WithWord: IStory = {};

/** Nobody would notice the deletion, so the dialog only asks. */
export const WithoutWord: IStory = { args: { word: undefined, description: "Nobody holds this role." } };
