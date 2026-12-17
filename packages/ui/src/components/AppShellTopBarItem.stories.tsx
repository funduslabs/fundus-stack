import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bell } from "lucide-react";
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

/** An icon with a count, such as the unread notifications; above 99 it shows `99+`. */
export const WithCount: IStory = {
  args: {
    shape: "round",
    count: 3,
    "aria-label": "Notifications, 3 unread",
    children: (
      <span className="flex size-8 items-center justify-center">
        <Bell aria-hidden="true" className="size-4" />
      </span>
    ),
  },
};
