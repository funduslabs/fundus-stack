import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bot, Server } from "lucide-react";
import { Sidebar, SidebarContent } from "./Sidebar.tsx";
import { SidebarGroup } from "./SidebarGroup.tsx";
import { SidebarItem } from "./SidebarItem.tsx";

const meta: Meta<typeof SidebarGroup> = {
  title: "Layouts/Sidebar/SidebarGroup",
  component: SidebarGroup,
  args: {
    label: "Gateway",
    children: (
      <>
        <SidebarItem href="#servers" icon={<Server />}>
          Servers
        </SidebarItem>
        <SidebarItem href="#agents" icon={<Bot />}>
          Agents
        </SidebarItem>
      </>
    ),
  },
  decorators: [
    (Story) => (
      <div className="w-60 rounded-xl border border-border bg-canvas">
        <Sidebar>
          <SidebarContent>{Story()}</SidebarContent>
        </Sidebar>
      </div>
    ),
  ],
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

/** The label toggles the items. */
export const Collapsible: IStory = { args: { isCollapsible: true } };
