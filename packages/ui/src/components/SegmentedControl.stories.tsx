import type { Meta, StoryObj } from "@storybook/react-vite";
import { Columns3, List, Rows3 } from "lucide-react";
import { SegmentedControl, SegmentedControlItem } from "./SegmentedControl.tsx";

const meta: Meta<typeof SegmentedControl> = {
  title: "Forms/SegmentedControl",
  component: SegmentedControl,
  args: { "aria-label": "Time range", defaultValue: "7d" },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {
  render: (args) => (
    <SegmentedControl {...args}>
      <SegmentedControlItem value="24h">24h</SegmentedControlItem>
      <SegmentedControlItem value="7d">7 days</SegmentedControlItem>
      <SegmentedControlItem value="30d">30 days</SegmentedControlItem>
      <SegmentedControlItem value="90d">90 days</SegmentedControlItem>
    </SegmentedControl>
  ),
};

export const WithIcons: IStory = {
  render: () => (
    <SegmentedControl aria-label="View" defaultValue="list" size="sm">
      <SegmentedControlItem value="list">
        <List /> List
      </SegmentedControlItem>
      <SegmentedControlItem value="board">
        <Columns3 /> Board
      </SegmentedControlItem>
      <SegmentedControlItem value="table">
        <Rows3 /> Table
      </SegmentedControlItem>
    </SegmentedControl>
  ),
};
