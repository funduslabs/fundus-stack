import type { Meta, StoryObj } from "@storybook/react-vite";
import { NAVIGATION_ICONS } from "../constants/NAVIGATION_ICONS.ts";
import { NavigationIcon } from "./NavigationIcon.tsx";

const meta: Meta<typeof NavigationIcon> = {
  title: "Components/NavigationIcon",
  component: NavigationIcon,
  args: { name: "server", className: "size-5" },
  argTypes: { name: { control: "select", options: Object.keys(NAVIGATION_ICONS) } },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

/** Every name a manifest may use for a navigation entry. */
export const IconSet: IStory = {
  render: () => (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-3 text-sm text-fg-muted">
      {Object.keys(NAVIGATION_ICONS).map((name) => (
        <li key={name} className="flex items-center gap-2">
          <NavigationIcon name={name} className="size-4 text-fg" />
          <code>{name}</code>
        </li>
      ))}
    </ul>
  ),
};

/** A name the set does not have gets a neutral icon. */
export const UnknownName: IStory = { args: { name: "no-such-icon" } };
