import type { Meta, StoryObj } from "@storybook/react-vite";
import { Settings, Users } from "lucide-react";
import { Sidebar, SidebarContent } from "./Sidebar.tsx";
import { SidebarItem } from "./SidebarItem.tsx";
import { SidebarStack } from "./SidebarStack.tsx";

const meta: Meta<typeof SidebarStack> = {
  title: "Layouts/Sidebar/SidebarStack",
  component: SidebarStack,
  decorators: [
    (Story) => (
      <div className="h-60 w-60 rounded-xl border border-border bg-canvas">
        <Sidebar>
          <SidebarContent>{Story()}</SidebarContent>
        </Sidebar>
      </div>
    ),
  ],
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** The main pages, level 0. "Layouts/Sidebar" shows the stack moving between levels. */
export const Root: IStory = {
  args: {
    level: 0,
    children: (
      <SidebarItem href="#settings" icon={<Settings />}>
        Settings
      </SidebarItem>
    ),
  },
};

/** A level opened from the main pages. */
export const Nested: IStory = {
  args: {
    level: 1,
    children: (
      <SidebarItem href="#members" icon={<Users />}>
        Members
      </SidebarItem>
    ),
  },
};
