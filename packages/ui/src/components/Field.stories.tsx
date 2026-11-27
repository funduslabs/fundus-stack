import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "./Checkbox.tsx";
import { Field, Fieldset } from "./Field.tsx";
import { Input, Textarea } from "./Input.tsx";
import { Switch } from "./Switch.tsx";

const meta = {
  title: "Forms/Field",
  component: Field,
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
  args: { label: "Server name", children: <Input placeholder="production-github" /> },
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithDescription: Story = {
  args: {
    label: "Server name",
    description: "Shown to users in tool approvals. Lowercase letters, digits and dashes.",
    required: true,
  },
};

export const WithError: Story = {
  args: {
    label: "Endpoint URL",
    error: "Enter a URL starting with https://",
    children: <Input defaultValue="http://internal.example" />,
  },
};

export const Disabled: Story = {
  args: { label: "Tenant ID", disabled: true, children: <Input defaultValue="ten_acme" /> },
};

export const TextareaField: Story = {
  args: {
    label: "Justification",
    description: "Reviewers see this when they approve the request.",
    children: <Textarea autoResize placeholder="Why do you need access?" />,
  },
};

export const CheckboxField: Story = {
  args: {
    label: "Require approval for write tools",
    description: "Tools that change data need a second person to approve each call.",
    orientation: "horizontal",
    children: <Checkbox defaultChecked />,
  },
};

export const SettingRow: Story = {
  args: {
    label: "Observe mode",
    description: "Log policy decisions without blocking requests.",
    orientation: "horizontal",
    controlPlacement: "end",
    children: <Switch />,
  },
};

export const Group: Story = {
  render: () => (
    <Fieldset legend="Notifications" description="Where approval requests are sent.">
      <Field label="Email" orientation="horizontal">
        <Checkbox defaultChecked />
      </Field>
      <Field label="Microsoft Teams" orientation="horizontal">
        <Checkbox />
      </Field>
      <Field label="Slack" orientation="horizontal">
        <Checkbox />
      </Field>
    </Fieldset>
  ),
};
