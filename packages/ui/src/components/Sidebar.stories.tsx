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
  Settings,
  Shield,
  Users,
} from "lucide-react";
import { type JSX, useState } from "react";
import { Avatar } from "./Avatar.tsx";
import { IconButton } from "./IconButton.tsx";
import { KbdShortcut } from "./Kbd.tsx";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader } from "./Sidebar.tsx";
import { SidebarGroup } from "./SidebarGroup.tsx";
import { SidebarItem } from "./SidebarItem.tsx";
import { SidebarStack } from "./SidebarStack.tsx";

const meta: Meta<typeof Sidebar> = {
  title: "Layouts/Sidebar",
  component: Sidebar,
  decorators: [
    (Story) => <div className="h-[36rem] w-60 rounded-xl border border-border bg-canvas">{Story()}</div>,
  ],
};

export default meta;
type IStory = StoryObj<typeof meta>;

function TenantHeader(): JSX.Element {
  return (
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
  );
}

function GatewayGroup(): JSX.Element {
  return (
    <SidebarGroup
      label="Gateway"
      isCollapsible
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
  );
}

export const Default: IStory = {
  render: () => (
    <Sidebar>
      <TenantHeader />
      <SidebarContent>
        <SidebarGroup>
          <SidebarItem href="#inbox" icon={<Inbox />} count={3}>
            Inbox
          </SidebarItem>
          <SidebarItem href="#overview" icon={<LayoutDashboard />} isActive>
            Overview
          </SidebarItem>
        </SidebarGroup>
        <GatewayGroup />
        <SidebarGroup label="Access" isCollapsible>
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

interface ISettingsLevelProps {
  /** Pops the settings level off the stack. */
  readonly onBack: () => void;
}

function SettingsLevel({ onBack }: ISettingsLevelProps): JSX.Element {
  return (
    <>
      <SidebarGroup>
        <SidebarItem icon={<ArrowLeft />} onClick={onBack}>
          Back
        </SidebarItem>
      </SidebarGroup>
      <SidebarGroup label="Settings">
        <SidebarItem href="#members" icon={<Users />} isActive>
          Members
        </SidebarItem>
        <SidebarItem href="#keys" icon={<KeyRound />}>
          API keys
        </SidebarItem>
      </SidebarGroup>
    </>
  );
}

interface IRootLevelProps {
  /** Pushes the settings level onto the stack. */
  readonly onSettingsOpen: () => void;
}

function RootLevel({ onSettingsOpen }: IRootLevelProps): JSX.Element {
  return (
    <SidebarGroup>
      <SidebarItem href="#overview" icon={<LayoutDashboard />} isActive>
        Overview
      </SidebarItem>
      <SidebarItem href="#servers" icon={<Server />}>
        Servers
      </SidebarItem>
      <SidebarItem icon={<Settings />} onClick={onSettingsOpen}>
        Settings
      </SidebarItem>
    </SidebarGroup>
  );
}

function StackedSidebar(): JSX.Element {
  const [isInSettings, setInSettings] = useState(false);

  function handleBack(): void {
    setInSettings(false);
  }

  function handleSettingsOpen(): void {
    setInSettings(true);
  }

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarStack level={isInSettings ? 1 : 0}>
          {isInSettings ? (
            <SettingsLevel onBack={handleBack} />
          ) : (
            <RootLevel onSettingsOpen={handleSettingsOpen} />
          )}
        </SidebarStack>
      </SidebarContent>
    </Sidebar>
  );
}

/** `SidebarStack`: "Settings" pushes a level onto the stack, "Back" pops it. */
export const Stack: IStory = {
  render: () => <StackedSidebar />,
};
