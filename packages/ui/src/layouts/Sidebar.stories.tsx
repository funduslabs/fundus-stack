import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ArrowLeft,
  Bot,
  ChevronsUpDown,
  CircleHelp,
  FileText,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Plus,
  Search,
  Server,
  Shield,
  Settings,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Avatar } from "../components/Avatar.tsx";
import { IconButton } from "../components/IconButton.tsx";
import { KbdShortcut } from "../components/Kbd.tsx";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarStack,
} from "./Sidebar.tsx";

const meta = {
  title: "Layouts/Sidebar",
  component: Sidebar,
  decorators: [
    (Story) => <div className="h-[36rem] w-60 rounded-xl border border-border bg-canvas">{Story()}</div>,
  ],
} satisfies Meta<typeof Sidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Sidebar>
      <SidebarHeader>
        <button
          type="button"
          className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2.5 text-start hover:bg-hover focus-ring"
        >
          <Avatar name="Acme Corp" shape="square" size="md" />
          <span className="flex-1 truncate font-semibold">Acme Corp</span>
          <ChevronsUpDown className="size-3.5 text-fg-subtle" aria-hidden="true" />
        </button>
        <IconButton label="Search" icon={<Search />} size="sm" />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarItem href="#inbox" icon={<Inbox />} count={3}>
            Inbox
          </SidebarItem>
          <SidebarItem href="#overview" icon={<LayoutDashboard />} active>
            Overview
          </SidebarItem>
        </SidebarGroup>
        <SidebarGroup
          label="Gateway"
          collapsible
          actions={<IconButton label="Connect server" icon={<Plus />} size="sm" className="size-7" />}
        >
          <SidebarItem href="#servers" icon={<Server />} count={12}>
            Servers
          </SidebarItem>
          <SidebarItem href="#agents" icon={<Bot />}>
            Agents
          </SidebarItem>
          <SidebarItem href="#policies" icon={<Shield />}>
            Policies
          </SidebarItem>
          <SidebarItem href="#audit" icon={<FileText />}>
            Audit log
          </SidebarItem>
        </SidebarGroup>
        <SidebarGroup label="Access" collapsible>
          <SidebarItem href="#members" icon={<Users />}>
            Members
          </SidebarItem>
          <SidebarItem href="#keys" icon={<KeyRound />}>
            API keys
          </SidebarItem>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarItem icon={<CircleHelp />}>
          Help & shortcuts <KbdShortcut keys={["?"]} className="ml-auto" />
        </SidebarItem>
      </SidebarFooter>
    </Sidebar>
  ),
};

function StackedSidebar() {
  const [inSettings, setInSettings] = useState(false);
  return (
    <Sidebar>
      <SidebarContent>
        <SidebarStack level={inSettings ? 1 : 0}>
          {inSettings ? (
            <>
              <SidebarGroup>
                <SidebarItem icon={<ArrowLeft />} onClick={() => setInSettings(false)}>
                  Back
                </SidebarItem>
              </SidebarGroup>
              <SidebarGroup label="Settings">
                <SidebarItem href="#members" icon={<Users />} active>
                  Members
                </SidebarItem>
                <SidebarItem href="#keys" icon={<KeyRound />}>
                  API keys
                </SidebarItem>
              </SidebarGroup>
            </>
          ) : (
            <SidebarGroup>
              <SidebarItem href="#overview" icon={<LayoutDashboard />} active>
                Overview
              </SidebarItem>
              <SidebarItem href="#servers" icon={<Server />}>
                Servers
              </SidebarItem>
              <SidebarItem icon={<Settings />} onClick={() => setInSettings(true)}>
                Settings
              </SidebarItem>
            </SidebarGroup>
          )}
        </SidebarStack>
      </SidebarContent>
    </Sidebar>
  );
}

/** `SidebarStack`: "Settings" pushes a level onto the stack, "Back" pops it. */
export const Stack: Story = {
  render: () => <StackedSidebar />,
};
