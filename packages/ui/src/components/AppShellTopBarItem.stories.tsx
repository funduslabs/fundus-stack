import type { Meta, StoryObj } from "@storybook/react-vite";
import { Avatar } from "./Avatar.tsx";
import { AppShellTopBarItem } from "./AppShellTopBarItem.tsx";

const meta: Meta<typeof AppShellTopBarItem> = {
  title: "Layouts/AppShell/AppShellTopBarItem",
  component: AppShellTopBarItem,
  args: { children: "Acme Corp" },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** Text, such as a product switcher. */
export const Label: IStory = {};

/** An avatar, such as the menu of the signed-in user. */
export const Round: IStory = {
  args: { shape: "round", "aria-label": "Ada Lovelace", children: <Avatar name="Ada Lovelace" size="sm" /> },
};
