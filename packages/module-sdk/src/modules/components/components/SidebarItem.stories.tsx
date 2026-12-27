import type { Meta, StoryObj } from "@storybook/react-vite";
import { Server } from "lucide-react";
import { Sidebar, SidebarContent } from "./Sidebar.tsx";
import { SidebarItem } from "./SidebarItem.tsx";

const meta: Meta<typeof SidebarItem> = {
  title: "Layouts/Sidebar/SidebarItem",
  component: SidebarItem,
  args: { href: "#servers", icon: <Server />, children: "Servers" },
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

/** A link to a page. */
export const Default: IStory = {};

/** The page the user is on. */
export const Active: IStory = { args: { isActive: true } };

/** Open: the pages below the entry, inset. */
export const WithSubItems: IStory = {
  args: {
    isOpen: true,
    items: (
      <>
        <SidebarItem href="#internal" isActive>
          Internal
        </SidebarItem>
        <SidebarItem href="#external">External</SidebarItem>
      </>
    ),
  },
};

/** With the number of entries on the page. */
export const WithCount: IStory = { args: { count: 12 } };
