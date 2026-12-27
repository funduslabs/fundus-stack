import type { Meta, StoryObj } from "@storybook/react-vite";
import { Heading } from "./Heading.tsx";

const meta: Meta<typeof Heading> = {
  title: "Components/Heading",
  component: Heading,
  args: { level: 2, children: "Production tenants" },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

export const Levels: IStory = {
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
