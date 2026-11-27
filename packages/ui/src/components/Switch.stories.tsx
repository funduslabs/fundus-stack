import type { Meta, StoryObj } from "@storybook/react-vite";
import { Field } from "./Field.tsx";
import { Switch } from "./Switch.tsx";

const meta = {
  title: "Forms/Switch",
  component: Switch,
  args: { "aria-label": "Enabled" },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md"] } },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const States: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Switch aria-label="Off" />
      <Switch aria-label="On" defaultChecked />
      <Switch aria-label="Small" size="sm" defaultChecked />
      <Switch aria-label="Disabled" disabled />
      <Switch aria-label="Disabled on" disabled defaultChecked />
    </div>
  ),
};

export const Settings: Story = {
  render: () => (
    <div className="flex w-96 flex-col divide-y divide-border-subtle rounded-xl border border-border bg-surface shadow-card">
      {[
        {
          label: "Enforce SSO",
          description: "Members must sign in through your identity provider.",
          on: true,
        },
        { label: "Observe mode", description: "Log policy decisions without blocking requests.", on: false },
        { label: "Weekly digest", description: "A summary of blocked requests every Monday.", on: true },
      ].map((setting) => (
        <Field
          key={setting.label}
          label={setting.label}
          description={setting.description}
          orientation="horizontal"
          controlPlacement="end"
          className="p-4"
        >
          <Switch defaultChecked={setting.on} />
        </Field>
      ))}
    </div>
  ),
};
