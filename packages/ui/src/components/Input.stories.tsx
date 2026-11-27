import type { Meta, StoryObj } from "@storybook/react-vite";
import { Search } from "lucide-react";
import { CopyButton } from "./CopyButton.tsx";
import { Input, Textarea } from "./Input.tsx";
import { Kbd } from "./Kbd.tsx";

const meta = {
  title: "Forms/Input",
  component: Input,
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
  args: { placeholder: "Search servers…", "aria-label": "Search servers" },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      <Input size="sm" placeholder="Small" aria-label="Small" />
      <Input size="md" placeholder="Medium" aria-label="Medium" />
      <Input size="lg" placeholder="Large" aria-label="Large" />
    </div>
  ),
};

export const WithLeadingIcon: Story = {
  args: { leading: <Search />, trailing: <Kbd>/</Kbd> },
};

export const WithUnit: Story = {
  args: {
    type: "number",
    defaultValue: 30,
    trailing: "days",
    "aria-label": "Retention",
    placeholder: undefined,
  },
};

export const ReadOnlyWithCopy: Story = {
  args: {
    readOnly: true,
    defaultValue: "https://gateway.example.com/mcp/v1",
    "aria-label": "Endpoint",
    trailing: <CopyButton value="https://gateway.example.com/mcp/v1" className="-mr-1.5 size-7" />,
  },
};

export const Invalid: Story = { args: { "aria-invalid": true, defaultValue: "not-an-email" } };

export const Disabled: Story = { args: { disabled: true, defaultValue: "Locked by policy" } };

export const TextArea: Story = {
  render: () => <Textarea aria-label="Description" placeholder="Describe what this server is for." />,
};
