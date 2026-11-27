import type { Meta, StoryObj } from "@storybook/react-vite";
import { Inbox, SearchX } from "lucide-react";
import { Button } from "./Button.tsx";
import { EmptyState } from "./EmptyState.tsx";

const meta = {
  title: "Data display/EmptyState",
  component: EmptyState,
  args: {
    icon: <Inbox />,
    title: "No pending approvals",
    description: "Requests that need your approval show up here.",
  },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithActions: Story = {
  args: {
    icon: <SearchX />,
    title: "No results",
    description: "No audit events match these filters.",
    actions: (
      <>
        <Button>Clear filters</Button>
        <Button variant="primary">Export all</Button>
      </>
    ),
  },
};
