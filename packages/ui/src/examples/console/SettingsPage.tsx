import { Plus } from "lucide-react";
import { Button } from "../../components/Button.tsx";
import { CopyButton } from "../../components/CopyButton.tsx";
import { Field, Fieldset } from "../../components/Field.tsx";
import { Input, Textarea } from "../../components/Input.tsx";
import { RadioGroup, RadioGroupItem } from "../../components/RadioGroup.tsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/Select.tsx";
import { Slider } from "../../components/Slider.tsx";
import { Switch } from "../../components/Switch.tsx";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/Table.tsx";
import { Page, PageHeader, PageSection } from "../../layouts/Page.tsx";
import { apiKeys } from "./data.ts";

export function SettingsPage() {
  return (
    <Page width="default">
      <PageHeader
        title="Settings"
        description="Configure how this tenant signs in, where its data lives and who can automate it."
      />

      <PageSection layout="split" title="Tenant" description="Visible to all members of Acme Corp.">
        <div className="flex flex-col gap-5">
          <Field label="Name">
            <Input defaultValue="Acme Corp" />
          </Field>
          <Field label="Tenant ID" description="Use it in API calls and support requests.">
            <Input
              readOnly
              defaultValue="ten_01JD7XQ8M3K2"
              inputClassName="font-mono text-sm"
              trailing={
                <CopyButton value="ten_01JD7XQ8M3K2" label="Copy tenant ID" className="-mr-1.5 size-7" />
              }
            />
          </Field>
          <Field label="Data region" description="Fixed at creation." disabled>
            <Select defaultValue="eu">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="eu">EU (Frankfurt)</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field
            label="Notice for members"
            description="Shown on the login screen. Markdown is not supported."
          >
            <Textarea defaultValue="Use of AI agents is subject to the Acme acceptable use policy (AUP-7)." />
          </Field>
        </div>
      </PageSection>

      <PageSection layout="split" title="Sign-in" description="Applies to every member and agent owner.">
        <div className="flex flex-col gap-6">
          <Fieldset legend="Login method">
            <RadioGroup defaultValue="sso" aria-label="Login method">
              <RadioGroupItem
                value="sso"
                label="SSO only"
                description="Members sign in with Microsoft Entra ID."
              />
              <RadioGroupItem
                value="sso-password"
                label="SSO and password"
                description="Allows break-glass accounts with a password and passkey."
              />
            </RadioGroup>
          </Fieldset>
          <Field
            label="Require phishing-resistant MFA"
            description="Passkeys or FIDO2 keys for everyone who can change policies."
            orientation="horizontal"
            controlPlacement="end"
          >
            <Switch defaultChecked />
          </Field>
          <Field label="Session lifetime" description="8 hours, then members sign in again.">
            <Slider defaultValue={[8]} min={1} max={24} />
          </Field>
        </div>
      </PageSection>

      <PageSection
        title="API keys"
        description="For CI pipelines and integrations. Keys inherit the permissions of the member who created them."
        actions={
          <Button size="sm">
            <Plus /> Create key
          </Button>
        }
      >
        <div className="overflow-hidden rounded-xl border border-border">
          <Table>
            <TableCaption className="sr-only">API keys</TableCaption>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Name</TableHead>
                <TableHead>Key</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Last used</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {apiKeys.map((key) => (
                <TableRow key={key.id}>
                  <TableCell className="font-medium">{key.name}</TableCell>
                  <TableCell>
                    <span className="font-mono text-sm text-fg-muted">{key.prefix}••••••••••••</span>
                  </TableCell>
                  <TableCell className="text-fg-muted">{key.created}</TableCell>
                  <TableCell className="text-fg-muted">{key.lastUsed}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </PageSection>

      <PageSection
        title="Delete tenant"
        description="Removes all servers, policies and audit data after 30 days. This cannot be undone."
        actions={<Button variant="danger">Delete tenant</Button>}
      />
    </Page>
  );
}
