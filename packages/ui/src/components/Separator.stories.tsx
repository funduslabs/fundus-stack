import type { Meta, StoryObj } from "@storybook/react-vite";
import { Separator } from "./Separator.tsx";

const meta: Meta<typeof Separator> = {
  title: "Components/Separator",
  component: Separator,
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Horizontal: IStory = {};

export const WithLabel: IStory = { args: { label: "or" } };

export const Vertical: IStory = {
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
