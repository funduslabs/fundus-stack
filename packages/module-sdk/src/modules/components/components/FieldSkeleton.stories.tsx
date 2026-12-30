import type { Meta, StoryObj } from "@storybook/react-vite";
import { FieldSkeleton } from "./FieldSkeleton.tsx";
import { SkeletonGroup } from "./SkeletonGroup.tsx";

const meta: Meta<typeof FieldSkeleton> = {
  title: "Components/FieldSkeleton",
  component: FieldSkeleton,
  decorators: [
    (Story) => (
      <SkeletonGroup label="Loading" className="w-96">
        {Story()}
      </SkeletonGroup>
    ),
  ],
  args: { label: "Name" },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** The label is known and stands there as text. */
export const Default: IStory = {};

/** A text area with its help text. */
export const WithDescription: IStory = {
  args: { label: "Description", description: "Shown in the navigation.", controlClassName: "h-20" },
};
