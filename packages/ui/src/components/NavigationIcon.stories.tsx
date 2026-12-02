import type { Meta, StoryObj } from "@storybook/react-vite";
import { NavigationIcon, navigationIcons } from "./NavigationIcon.tsx";

const meta = {
  title: "Components/NavigationIcon",
  component: NavigationIcon,
  args: { name: "server", className: "size-5" },
  argTypes: { name: { control: "select", options: Object.keys(navigationIcons) } },
} satisfies Meta<typeof NavigationIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Every name a manifest may use for a navigation entry. */
export const IconSet: Story = {
  render: () => (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-3 text-sm text-fg-muted">
      {Object.keys(navigationIcons).map((name) => (
        <li key={name} className="flex items-center gap-2">
          <NavigationIcon name={name} className="size-4 text-fg" />
          <code>{name}</code>
        </li>
      ))}
    </ul>
  ),
};
