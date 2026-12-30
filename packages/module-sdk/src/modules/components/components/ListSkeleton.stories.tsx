import type { Meta, StoryObj } from "@storybook/react-vite";
import { ListSkeleton } from "./ListSkeleton.tsx";
import { SkeletonGroup } from "./SkeletonGroup.tsx";

const meta: Meta<typeof ListSkeleton> = {
  title: "Components/ListSkeleton",
  component: ListSkeleton,
  decorators: [
    (Story) => (
      <SkeletonGroup label="Loading" className="w-96">
        {Story()}
      </SkeletonGroup>
    ),
  ],
  args: { count: 3, className: "gap-3" },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** Rows with one line. */
export const Default: IStory = {};

/** Rows with a quieter line below their text. */
export const WithDescription: IStory = { args: { hasDescription: true } };
