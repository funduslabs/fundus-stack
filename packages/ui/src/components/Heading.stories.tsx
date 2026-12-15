import type { Meta, StoryObj } from "@storybook/react-vite";
import { Code } from "./Code.tsx";
import { Heading } from "./Heading.tsx";
import { Text } from "./Text.tsx";

const meta: Meta<typeof Text> = {
  title: "Components/Typography",
  component: Text,
  args: { children: "Every request to a tool is checked against the policies of its tenant." },
  argTypes: {
    size: { control: "inline-radio", options: ["xs", "sm", "base", "md", "lg"] },
    tone: {
      control: "select",
      options: ["default", "muted", "data", "accent", "success", "warning", "danger"],
    },
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Body: IStory = {};

export const Headings: IStory = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Heading level={1} size="2xl">
        Access policies
      </Heading>
      <Heading level={2}>Production tenants</Heading>
      <Heading level={3}>Approval rules</Heading>
      <Heading level={4}>Escalation</Heading>
    </div>
  ),
};

export const Tones: IStory = {
  render: () => (
    <div className="flex flex-col gap-1">
      <Text>Default text for content.</Text>
      <Text tone="muted">Muted text for secondary information.</Text>
      <Text tone="data">Data text for figures and readings.</Text>
      <Text tone="accent">Accent text for emphasis.</Text>
      <Text tone="success">The policy was published.</Text>
      <Text tone="warning">This server has not reported in 10 minutes.</Text>
      <Text tone="danger">The token has expired.</Text>
    </div>
  ),
};

export const InlineCode: IStory = {
  render: () => (
    <Text className="max-w-md">
      Events use the type <Code>policy.published</Code> and carry the tenant in <Code>tenantId</Code>.
    </Text>
  ),
};
