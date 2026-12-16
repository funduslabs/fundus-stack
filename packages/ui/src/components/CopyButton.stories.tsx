import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Code } from "./Code.tsx";
import { CopyButton } from "./CopyButton.tsx";

const meta: Meta<typeof CopyButton> = {
  title: "Components/CopyButton",
  component: CopyButton,
  args: { value: "srv_01JD8Z6K4M2Q", label: "Copy server ID", onCopied: fn() },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {
  render: (args) => (
    <div className="flex items-center gap-1">
      <Code>{args.value}</Code>
      <CopyButton {...args} />
    </div>
  ),
};
