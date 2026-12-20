import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileText, Inbox, LayoutDashboard, Server, Settings, Shield } from "lucide-react";
import type { JSX } from "react";
import { AppShell, AppShellBody, AppShellHeader, AppShellTopBar } from "./AppShell.tsx";
import { AppShellBanner } from "./AppShellBanner.tsx";
import { AppShellTopBarItem } from "./AppShellTopBarItem.tsx";
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from "./Breadcrumb.tsx";
import { Button } from "./Button.tsx";
import { CommandMenuTrigger } from "./CommandMenuTrigger.tsx";
import { EmptyState } from "./EmptyState.tsx";
import { Page, PageHeader } from "./Page.tsx";
import { Sidebar, SidebarContent, SidebarHeader } from "./Sidebar.tsx";
import { SidebarGroup } from "./SidebarGroup.tsx";
import { SidebarItem } from "./SidebarItem.tsx";

const meta: Meta<typeof AppShell> = {
  title: "Layouts/AppShell",
  component: AppShell,
  parameters: { layout: "fullscreen" },
};

export default meta;
type IStory = StoryObj<typeof meta>;

function ShellSidebar(): JSX.Element {
  return (
    <Sidebar>
      <SidebarHeader>
        <span className="px-2 text-md font-display font-medium tracking-display">Acme Corp</span>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarItem href="#inbox" icon={<Inbox />} count={3}>
            Inbox
          </SidebarItem>
          <SidebarItem href="#overview" icon={<LayoutDashboard />} isActive>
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
}

export const Default: IStory = {
  args: {
    sidebar: <ShellSidebar />,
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

/** A state that holds on every page until the user ends it: a banner above the top bar. */
export const WithBanner: IStory = {
  args: {
    ...Default.args,
    banner: (
      <AppShellBanner
        actions={
          <Button size="sm" variant="secondary">
            Switch off
          </Button>
        }
      >
        The module <code>invoices</code> loads from http://localhost:5173, only for you.
      </AppShellBanner>
    ),
  },
};

export const Mobile: IStory = {
  ...Default,
  globals: { viewport: { value: "mobile1" } },
};

function OverviewBody(): JSX.Element {
  return (
    <AppShellBody>
      <Page>
        <PageHeader title="Overview" description="What is happening across your tenants." />
      </Page>
    </AppShellBody>
  );
}

/** A bar across the whole window: the app's name on the left, as an `AppShellTopBarItem`, the search in the middle. */
export const WithTopBar: IStory = {
  args: {
    sidebar: <ShellSidebar />,
    topBar: (
      <AppShellTopBar
        start={<AppShellTopBarItem>Acme Corp</AppShellTopBarItem>}
        center={<CommandMenuTrigger label="Search or run a command" className="w-full sm:w-full" />}
        end={<Button size="sm">Help</Button>}
      />
    ),
    children: <OverviewBody />,
  },
};

export const WithTopBarOnMobile: IStory = {
  ...WithTopBar,
  globals: { viewport: { value: "mobile1" } },
};

/** No sidebar, e.g. for a page with nothing to navigate: the content fills the width, and there is no drawer. */
export const WithoutSidebar: IStory = {
  args: { ...WithTopBar.args, sidebar: undefined },
};
