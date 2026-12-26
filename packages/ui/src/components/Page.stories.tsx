import type { Meta, StoryObj } from "@storybook/react-vite";
import type { JSX } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./Breadcrumb.tsx";
import { Button } from "./Button.tsx";
import { Field } from "./Field.tsx";
import { Input } from "./Input.tsx";
import { Page, PageHeader, PageSection } from "./Page.tsx";
import { SegmentedControl, SegmentedControlItem } from "./SegmentedControl.tsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./Select.tsx";
import { Switch } from "./Switch.tsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./Tabs.tsx";

const meta: Meta<typeof Page> = {
  title: "Layouts/Page",
  component: Page,
  parameters: { layout: "fullscreen" },
};

export default meta;
type IStory = StoryObj<typeof meta>;

function SettingsBreadcrumb(): JSX.Element {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#workspace">Workspace</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Settings</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function TenantSection(): JSX.Element {
  return (
    <PageSection layout="split" title="Tenant" description="Visible to all members.">
      <div className="flex flex-col gap-4">
        <Field label="Name">
          <Input defaultValue="Acme Corp" />
        </Field>
        <Field label="Data region" description="Cannot be changed after creation." disabled>
          <Select defaultValue="eu">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="eu">EU (Frankfurt)</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      </div>
    </PageSection>
  );
}

function SignInSection(): JSX.Element {
  return (
    <PageSection layout="split" title="Sign-in" description="Applies to every member.">
      <div className="flex flex-col gap-4">
        <Field
          label="Enforce SSO"
          description="Members must use your identity provider."
          orientation="horizontal"
          controlPlacement="end"
        >
          <Switch defaultChecked />
        </Field>
        <Field
          label="Allow magic links"
          description="For guests without an SSO account."
          orientation="horizontal"
          controlPlacement="end"
        >
          <Switch />
        </Field>
      </div>
    </PageSection>
  );
}

export const Settings: IStory = {
  render: () => (
    <div className="min-h-dvh bg-surface">
      <Page>
        <Tabs defaultValue="general">
          <PageHeader
            breadcrumb={<SettingsBreadcrumb />}
            title="Settings"
            description="Configure how this tenant signs in and where its data lives."
          >
            <TabsList aria-label="Settings sections">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
              <TabsTrigger value="billing">Billing</TabsTrigger>
            </TabsList>
          </PageHeader>
          <TabsContent value="general" className="pt-0">
            <TenantSection />
            <SignInSection />
            <PageSection
              title="Danger zone"
              description="Deleting a tenant removes all its data after 30 days."
              actions={<Button variant="danger">Delete tenant</Button>}
            />
          </TabsContent>
          <TabsContent value="security" className="text-fg-muted">
            Security settings
          </TabsContent>
          <TabsContent value="billing" className="text-fg-muted">
            Billing settings
          </TabsContent>
        </Tabs>
      </Page>
    </div>
  ),
};

/** A page below another one: a back link to the parent above the title. */
export const Detail: IStory = {
  render: () => (
    <div className="min-h-dvh bg-surface">
      <Page>
        <PageHeader
          back={{ label: "Users", link: <a href="#users" aria-label="Users" /> }}
          title="Ada Lovelace"
          description="ada.lovelace@acme.example"
          actions={<Button>Deactivate</Button>}
        />
      </Page>
    </div>
  ),
};

/** More buttons, choices and tabs than fit beside each other on a phone: they go onto further rows. */
export const WithLongRows: IStory = {
  render: () => (
    <Page>
      <PageHeader
        title="Audit"
        description="Every call, who made it and why it was refused."
        actions={["Export as JSON", "Export as OCSF", "Changes of the settings", "Requests"].map((name) => (
          <Button key={name} variant="secondary">
            {name}
          </Button>
        ))}
      />
      <PageSection
        title="What is stopped?"
        description="Kill switches and blocked servers."
        actions={["Open the kill switches", "Open the servers", "Stop"].map((name) => (
          <Button key={name} variant="secondary">
            {name}
          </Button>
        ))}
      >
        <SegmentedControl aria-label="Time range" defaultValue="Last 7 days">
          {["Last hour", "Last 24 hours", "Last 7 days", "Last 30 days", "Custom"].map((name) => (
            <SegmentedControlItem key={name} value={name}>
              {name}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
        <Tabs defaultValue="Overview" className="mt-6">
          <TabsList aria-label="Server sections">
            {["Overview", "Tools", "Credentials", "Virtual servers", "Activity"].map((name) => (
              <TabsTrigger key={name} value={name}>
                {name}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="Overview">Health and usage of this server.</TabsContent>
        </Tabs>
      </PageSection>
    </Page>
  ),
};
