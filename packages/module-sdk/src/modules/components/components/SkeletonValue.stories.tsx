import type { Meta, StoryObj } from "@storybook/react-vite";
import { SkeletonGroup } from "./SkeletonGroup.tsx";
import { SkeletonValue } from "./SkeletonValue.tsx";

const meta: Meta<typeof SkeletonValue> = {
  title: "Components/SkeletonValue",
  component: SkeletonValue,
  decorators: [
    (Story) => (
      <SkeletonGroup label="Loading" className="w-96">
        {Story()}
      </SkeletonGroup>
    ),
  ],
  args: { shape: "text" },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** A line of text. */
export const Text: IStory = {};

/** A text with an icon before it, such as an owner. */
export const IconWithText: IStory = { args: { shape: "icon-with-text" } };

/** Several badges, such as roles. */
export const Badges: IStory = { args: { shape: "badges" } };
