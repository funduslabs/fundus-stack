import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./Button.tsx";
import { HoverPopover } from "./HoverPopover.tsx";

const meta: Meta<typeof HoverPopover> = {
  title: "Overlays/HoverPopover",
  component: HoverPopover,
  args: {
    trigger: <Button>3 Agents</Button>,
    title: "3 Agents",
    children: (
      <ul className="flex flex-col gap-2 text-sm">
        <li>invoice-reader</li>
        <li>ticket-triage</li>
        <li>contract-search</li>
      </ul>
    ),
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};
