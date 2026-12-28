import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "./Checkbox.tsx";
import { Field, Fieldset } from "./Field.tsx";
import { InfoPopover } from "./InfoPopover.tsx";
import { Input } from "./Input.tsx";
import { Switch } from "./Switch.tsx";
import { Textarea } from "./Textarea.tsx";

const meta: Meta<typeof Field> = {
  title: "Forms/Field",
  component: Field,
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
  args: { label: "Server name", children: <Input placeholder="production-github" /> },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

export const WithDescription: IStory = {
  args: {
    label: "Server name",
    description: "Shown to users in tool approvals. Lowercase letters, digits and dashes.",
    required: true,
  },
};

/** An explanation most people need not read, behind an "i" beside the control. */
export const WithInfo: IStory = {
  args: {
    label: "Address",
    description: "Members sign in here.",
    info: (
      <InfoPopover title="Managed by the operator">
        Only the operator of this installation can change the address.
      </InfoPopover>
    ),
    children: <Input value="acme.example.com" readOnly />,
  },
};

export const WithError: IStory = {
  args: {
    label: "Endpoint URL",
    error: "Enter a URL starting with https://",
    children: <Input defaultValue="http://internal.example" />,
  },
};

export const Disabled: IStory = {
  args: { label: "Tenant ID", disabled: true, children: <Input defaultValue="ten_acme" /> },
};

export const TextareaField: IStory = {
  args: {
    label: "Justification",
    description: "Reviewers see this when they approve the request.",
    children: <Textarea shouldAutoResize placeholder="Why do you need access?" />,
  },
};

export const CheckboxField: IStory = {
  args: {
    label: "Require approval for write tools",
    description: "Tools that change data need a second person to approve each call.",
    orientation: "horizontal",
    children: <Checkbox defaultChecked />,
  },
};

export const SettingRow: IStory = {
  args: {
    label: "Observe mode",
    description: "Log policy decisions without blocking requests.",
    orientation: "horizontal",
    controlPlacement: "end",
    children: <Switch />,
  },
};

/** The help text above the control: what somebody should know before they choose. */
export const DescriptionFirst: IStory = {
  args: {
    label: "Approver",
    description: "Receives every approval request for this server.",
    isDescriptionFirst: true,
    children: <Input />,
  },
};

export const Group: IStory = {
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
