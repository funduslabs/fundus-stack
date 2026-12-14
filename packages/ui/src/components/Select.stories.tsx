import type { Meta, StoryObj } from "@storybook/react-vite";
import { Field } from "./Field.tsx";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./Select.tsx";

const meta = {
  title: "Forms/Select",
  component: Select,
  decorators: [(Story) => <div className="w-64">{Story()}</div>],
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Field label="Retention">
      <Select defaultValue="90">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="30">30 days</SelectItem>
          <SelectItem value="90">90 days</SelectItem>
          <SelectItem value="365">1 year</SelectItem>
          <SelectItem value="forever" disabled>
            Forever
          </SelectItem>
        </SelectContent>
      </Select>
    </Field>
  ),
};

export const Placeholder: Story = {
  render: () => (
    <Field label="Identity provider" description="Members of this tenant sign in here.">
      <Select>
        <SelectTrigger>
          <SelectValue placeholder="Choose a provider" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>OpenID Connect</SelectLabel>
            <SelectItem value="entra">Microsoft Entra ID</SelectItem>
            <SelectItem value="okta">Okta</SelectItem>
            <SelectItem value="google">Google Workspace</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>Self-hosted</SelectLabel>
            <SelectItem value="keycloak">Keycloak</SelectItem>
            <SelectItem value="other">Other OpenID Connect provider</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  ),
};

export const Invalid: Story = {
  render: () => (
    <Field label="Region" error="Choose where data is stored.">
      <Select>
        <SelectTrigger>
          <SelectValue placeholder="Choose a region" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="eu">EU (Frankfurt)</SelectItem>
          <SelectItem value="us">US (Virginia)</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  ),
};

export const Small: Story = {
  render: () => (
    <Select defaultValue="all">
      <SelectTrigger size="sm" aria-label="Status" className="w-36">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All statuses</SelectItem>
        <SelectItem value="healthy">Healthy</SelectItem>
        <SelectItem value="offline">Offline</SelectItem>
      </SelectContent>
    </Select>
  ),
};
