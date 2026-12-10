import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileText, Inbox, LayoutDashboard, Server, Settings, Shield } from "lucide-react";
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from "../components/Breadcrumb.tsx";
import { Button } from "../components/Button.tsx";
import { CommandMenuTrigger } from "../components/CommandMenuTrigger.tsx";
import { EmptyState } from "../components/EmptyState.tsx";
import { AppShell, AppShellBody, AppShellHeader, AppShellTopBar, AppShellTopBarItem } from "./AppShell.tsx";
import { Page, PageHeader } from "./Page.tsx";
import { Sidebar, SidebarContent, SidebarGroup, SidebarHeader, SidebarItem } from "./Sidebar.tsx";

const meta = {
  title: "Layouts/AppShell",
  component: AppShell,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

const sidebar = (
  <Sidebar>
    <SidebarHeader>
      <span className="px-2 text-md font-display font-medium tracking-display">Acme Corp</span>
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
      <SidebarGroup label="Gateway">
        <SidebarItem href="#servers" icon={<Server />}>
          Servers
        </SidebarItem>
        <SidebarItem href="#policies" icon={<Shield />}>
          Policies
        </SidebarItem>
        <SidebarItem href="#audit" icon={<FileText />}>
          Audit log
        </SidebarItem>
      </SidebarGroup>
      <SidebarGroup label="Workspace">
        <SidebarItem href="#settings" icon={<Settings />}>
          Settings
        </SidebarItem>
      </SidebarGroup>
    </SidebarContent>
  </Sidebar>
);

export const Default: Story = {
  args: {
    sidebar,
    children: (
      <>
        <AppShellHeader>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbPage>Overview</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </AppShellHeader>
        <AppShellBody>
          <Page>
            <PageHeader
              title="Overview"
              description="What is happening across your tenants."
              actions={<Button variant="primary">Connect server</Button>}
            />
            <div className="rounded-xl border border-dashed border-border-strong">
              <EmptyState
                icon={<Server />}
                title="Nothing to show yet"
                description="Content of the page goes here."
              />
            </div>
          </Page>
        </AppShellBody>
      </>
    ),
  },
};

export const Mobile: Story = {
  ...Default,
  globals: { viewport: { value: "mobile1" } },
};

const page = (
  <AppShellBody>
    <Page>
      <PageHeader title="Overview" description="What is happening across your tenants." />
    </Page>
  </AppShellBody>
);

/** A bar across the whole window: the app's name on the left, as an `AppShellTopBarItem`, the search in the middle. */
export const WithTopBar: Story = {
  args: {
    sidebar,
    topBar: (
      <AppShellTopBar
        start={<AppShellTopBarItem>Acme Corp</AppShellTopBarItem>}
        center={<CommandMenuTrigger label="Search or run a command" className="w-full sm:w-full" />}
        end={<Button size="sm">Help</Button>}
      />
    ),
    children: page,
  },
};

export const WithTopBarOnMobile: Story = {
  ...WithTopBar,
  globals: { viewport: { value: "mobile1" } },
};

/** No sidebar, e.g. for a page with nothing to navigate: the content fills the width, and there is no drawer. */
export const WithoutSidebar: Story = {
  args: { ...WithTopBar.args, sidebar: undefined },
};
