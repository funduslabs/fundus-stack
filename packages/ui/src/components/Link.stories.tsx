import type { Meta, StoryObj } from "@storybook/react-vite";
import { Link } from "./Link.tsx";

const meta: Meta<typeof Link> = {
  title: "Components/Link",
  component: Link,
  args: { href: "#policies", children: "View policies" },
  argTypes: { variant: { control: "inline-radio", options: ["default", "inline", "muted"] } },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};
export const Muted: IStory = { args: { variant: "muted" } };

export const Inline: IStory = {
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
