import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../components/Breadcrumb.tsx";
import { Button } from "../components/Button.tsx";
import { Field } from "../components/Field.tsx";
import { Input } from "../components/Input.tsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/Select.tsx";
import { Switch } from "../components/Switch.tsx";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/Tabs.tsx";
import { Page, PageHeader, PageSection } from "./Page.tsx";

const meta = {
  title: "Layouts/Page",
  component: Page,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Page>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Settings: Story = {
  render: () => (
    <div className="min-h-dvh bg-surface">
      <Page>
        <Tabs defaultValue="general">
          <PageHeader
            breadcrumb={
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
            }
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
export const Detail: Story = {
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
