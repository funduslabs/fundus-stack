import type { Meta, StoryObj } from "@storybook/react-vite";
import { Spinner } from "./Spinner.tsx";

const meta: Meta<typeof Spinner> = {
  title: "Components/Spinner",
  component: Spinner,
  args: { label: "Loading" },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

export const Sizes: IStory = {
  render: () => (
    <div className="flex items-center gap-4 text-fg-muted">
      <Spinner className="size-3" />
      <Spinner className="size-4" />
      <Spinner className="size-6" />
      <Spinner className="size-8 text-accent" label="Loading servers" />
    </div>
  ),
};
