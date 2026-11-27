import type { Meta, StoryObj } from "@storybook/react-vite";
import { Fieldset } from "./Field.tsx";
import { RadioGroup, RadioGroupItem } from "./RadioGroup.tsx";

const meta = {
  title: "Forms/RadioGroup",
  component: RadioGroup,
  args: { defaultValue: "block", "aria-label": "Default decision" },
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <RadioGroup {...args}>
      <RadioGroupItem value="allow" label="Allow" />
      <RadioGroupItem value="block" label="Block" />
      <RadioGroupItem value="ask" label="Ask for approval" />
    </RadioGroup>
  ),
};

export const WithDescriptions: Story = {
  render: () => (
    <Fieldset legend="When no policy matches" className="w-96">
      <RadioGroup defaultValue="block" aria-label="When no policy matches">
        <RadioGroupItem value="allow" label="Allow" description="Requests pass and are logged." />
        <RadioGroupItem value="block" label="Block" description="Safest default for production tenants." />
        <RadioGroupItem
          value="ask"
          label="Ask for approval"
          description="An owner approves each request in Teams or Slack."
        />
        <RadioGroupItem
          value="legacy"
          label="Inherit from tenant"
          disabled
          description="Not available on this plan."
        />
      </RadioGroup>
    </Fieldset>
  ),
};

export const Horizontal: Story = {
  render: () => (
    <RadioGroup orientation="horizontal" defaultValue="eu" aria-label="Region">
      <RadioGroupItem value="eu" label="EU" />
      <RadioGroupItem value="us" label="US" />
      <RadioGroupItem value="ch" label="Switzerland" />
    </RadioGroup>
  ),
};
