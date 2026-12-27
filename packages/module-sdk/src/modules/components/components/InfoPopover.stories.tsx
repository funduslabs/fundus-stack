import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./Button.tsx";
import { InfoPopover } from "./InfoPopover.tsx";

const meta: Meta<typeof InfoPopover> = {
  title: "Overlays/InfoPopover",
  component: InfoPopover,
  args: {
    title: "Managed by the operator",
    children: "Only the operator of this installation can change the address.",
  },
  argTypes: { side: { control: "inline-radio", options: ["top", "right", "bottom", "left"] } },
  decorators: [(Story) => <div className="flex min-h-48 items-center justify-center">{Story()}</div>],
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** Opens on hover, by keyboard and on a click or tap. */
export const Default: IStory = {};

/** With what to do about it. */
export const WithAction: IStory = { args: { actions: <Button size="sm">Contact Us</Button> } };
