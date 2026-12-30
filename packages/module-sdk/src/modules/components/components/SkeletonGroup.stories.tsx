import type { Meta, StoryObj } from "@storybook/react-vite";
import { ListSkeleton } from "./ListSkeleton.tsx";
import { SkeletonGroup } from "./SkeletonGroup.tsx";

const meta: Meta<typeof SkeletonGroup> = {
  title: "Components/SkeletonGroup",
  component: SkeletonGroup,
  args: {
    label: "Loading the teams",
    className: "w-96",
    children: <ListSkeleton count={3} className="gap-3" />,
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** Tells screen readers once what loads; the placeholders in it are hidden from them. */
export const Default: IStory = {};
