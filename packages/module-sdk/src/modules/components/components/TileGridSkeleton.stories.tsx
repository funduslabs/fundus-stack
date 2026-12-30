import type { Meta, StoryObj } from "@storybook/react-vite";
import { SkeletonGroup } from "./SkeletonGroup.tsx";
import { TileGridSkeleton } from "./TileGridSkeleton.tsx";

const meta: Meta<typeof TileGridSkeleton> = {
  title: "Components/TileGridSkeleton",
  component: TileGridSkeleton,
  decorators: [
    (Story) => (
      <SkeletonGroup label="Loading" className="w-96">
        {Story()}
      </SkeletonGroup>
    ),
  ],
  args: { count: 4 },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** Tiles with a title and a description. */
export const Default: IStory = {};

/** Tiles with something at the bottom. */
export const WithFooter: IStory = { args: { footer: "code" } };
