import type { Meta, StoryObj } from "@storybook/react-vite";
import { Text } from "./Text.tsx";

const meta: Meta<typeof Text> = {
  title: "Components/Text",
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
