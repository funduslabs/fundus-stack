import type { Meta, StoryObj } from "@storybook/react-vite";
import { CopyButton } from "./CopyButton.tsx";
import { Code } from "./Typography.tsx";

const meta = {
  title: "Components/CopyButton",
  component: CopyButton,
  args: { value: "srv_01JD8Z6K4M2Q", label: "Copy server ID" },
} satisfies Meta<typeof CopyButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="flex items-center gap-1">
      <Code>{args.value}</Code>
      <CopyButton {...args} />
    </div>
  ),
};
