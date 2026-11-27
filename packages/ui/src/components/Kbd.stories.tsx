import type { Meta, StoryObj } from "@storybook/react-vite";
import { Kbd, KbdShortcut } from "./Kbd.tsx";

const meta = {
  title: "Components/Kbd",
  component: Kbd,
  args: { children: "Esc" },
} satisfies Meta<typeof Kbd>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Key: Story = {};

export const Shortcuts: Story = {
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
