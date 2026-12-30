import type { Meta, StoryObj } from "@storybook/react-vite";
import { DescriptionListSkeleton } from "./DescriptionListSkeleton.tsx";
import { SkeletonGroup } from "./SkeletonGroup.tsx";

const meta: Meta<typeof DescriptionListSkeleton> = {
  title: "Components/DescriptionListSkeleton",
  component: DescriptionListSkeleton,
  decorators: [
    (Story) => (
      <SkeletonGroup label="Loading" className="w-96">
        {Story()}
      </SkeletonGroup>
    ),
  ],
  args: {
    items: [{ term: "Status", shape: "badge" }, { term: "Client ID", shape: "code" }, { term: "Created" }],
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** The terms are known and stand there as text. */
export const Default: IStory = {};
