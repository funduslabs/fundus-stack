import type { Meta, StoryObj } from "@storybook/react-vite";
import { Kbd, KbdShortcut } from "./Kbd.tsx";

const meta: Meta<typeof Kbd> = {
  title: "Components/Kbd",
  component: Kbd,
  args: { children: "Esc" },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Key: IStory = {};

export const Shortcuts: IStory = {
  render: () => (
    <div className="flex flex-col gap-2 text-base text-fg-muted">
      <div className="flex items-center justify-between gap-8">
        Open command menu <KbdShortcut keys={["⌘", "K"]} />
      </div>
      <div className="flex items-center justify-between gap-8">
        Create policy <KbdShortcut keys={["C"]} />
      </div>
      <div className="flex items-center justify-between gap-8">
        Go to audit log <KbdShortcut keys={["G", "A"]} />
      </div>
    </div>
  ),
};
