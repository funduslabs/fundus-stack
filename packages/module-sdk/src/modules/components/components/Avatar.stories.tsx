import type { Meta, StoryObj } from "@storybook/react-vite";
import { Avatar, AvatarGroup } from "./Avatar.tsx";

const meta: Meta<typeof Avatar> = {
  title: "Components/Avatar",
  component: Avatar,
  args: { name: "Ada Lovelace", size: "lg" },
  argTypes: {
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
    shape: { control: "inline-radio", options: ["circle", "square"] },
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Initials: IStory = {};

export const Sizes: IStory = {
  render: () => (
    <div className="flex items-center gap-3">
      {(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
        <Avatar key={size} name="Grace Hopper" size={size} />
      ))}
    </div>
  ),
};

export const Colors: IStory = {
  render: () => (
    <div className="flex items-center gap-2">
      {[
        "Ada Lovelace",
        "Alan Turing",
        "Grace Hopper",
        "Linus Torvalds",
        "Margaret Hamilton",
        "Ken Thompson",
      ].map((name) => (
        <Avatar key={name} name={name} size="lg" />
      ))}
    </div>
  ),
};

export const Square: IStory = { args: { name: "Platform Team", shape: "square" } };

export const Group: IStory = {
  render: () => (
    <AvatarGroup max={4}>
      {[
        "Ada Lovelace",
        "Alan Turing",
        "Grace Hopper",
        "Linus Torvalds",
        "Margaret Hamilton",
        "Ken Thompson",
      ].map((name) => (
        <Avatar key={name} name={name} />
      ))}
    </AvatarGroup>
  ),
};
