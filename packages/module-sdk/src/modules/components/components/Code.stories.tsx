import type { Meta, StoryObj } from "@storybook/react-vite";
import { Code } from "./Code.tsx";
import { Text } from "./Text.tsx";

const meta: Meta<typeof Code> = {
  title: "Components/Code",
  component: Code,
  args: { children: "policy.published" },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

export const InText: IStory = {
  render: () => (
    <Text className="max-w-md">
      Events use the type <Code>policy.published</Code> and carry the tenant in <Code>tenantId</Code>.
    </Text>
  ),
};
