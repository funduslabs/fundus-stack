import type { Meta, StoryObj } from "@storybook/react-vite";
import { Progress } from "./Progress.tsx";

const meta = {
  title: "Data display/Progress",
  component: Progress,
  decorators: [(Story) => <div className="w-72">{Story()}</div>],
  args: { value: 64, "aria-label": "Sync progress" },
  argTypes: {
    tone: { control: "inline-radio", options: ["data", "accent", "success", "warning", "danger"] },
    size: { control: "inline-radio", options: ["sm", "md"] },
  },
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Tones: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <Progress value={30} aria-label="Data" />
      <Progress value={55} tone="accent" aria-label="Accent" />
      <Progress value={100} tone="success" aria-label="Success" />
      <Progress value={82} tone="warning" aria-label="Warning" />
      <Progress value={97} tone="danger" size="sm" aria-label="Danger" />
    </div>
  ),
};

export const Indeterminate: Story = { args: { value: null } };
