import type { Meta, StoryObj } from "@storybook/react-vite";
import { Separator } from "./Separator.tsx";

const meta = {
  title: "Components/Separator",
  component: Separator,
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Horizontal: Story = {};

export const WithLabel: Story = { args: { label: "or" } };

export const Vertical: Story = {
  render: () => (
    <div className="flex h-5 items-center gap-3 text-base text-fg-muted">
      <span>Policies</span>
      <Separator orientation="vertical" />
      <span>Servers</span>
      <Separator orientation="vertical" />
      <span>Audit log</span>
    </div>
  ),
};
