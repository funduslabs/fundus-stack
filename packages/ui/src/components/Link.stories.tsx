import type { Meta, StoryObj } from "@storybook/react-vite";
import { Link } from "./Link.tsx";

const meta = {
  title: "Components/Link",
  component: Link,
  args: { href: "#policies", children: "View policies" },
  argTypes: { variant: { control: "inline-radio", options: ["default", "inline", "muted"] } },
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Muted: Story = { args: { variant: "muted" } };

export const Inline: Story = {
  render: () => (
    <p className="max-w-sm text-base text-fg">
      Requests are logged for 90 days. See{" "}
      <Link variant="inline" href="#retention">
        data retention
      </Link>{" "}
      to change this.
    </p>
  ),
};
