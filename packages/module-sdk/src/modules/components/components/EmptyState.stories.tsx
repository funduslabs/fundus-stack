import type { Meta, StoryObj } from "@storybook/react-vite";
import { Inbox, SearchX } from "lucide-react";
import { Button } from "./Button.tsx";
import { EmptyState } from "./EmptyState.tsx";

const meta: Meta<typeof EmptyState> = {
  title: "Data display/EmptyState",
  component: EmptyState,
  args: {
    icon: <Inbox />,
    title: "No pending approvals",
    description: "Requests that need your approval show up here.",
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

export const WithActions: IStory = {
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

/** With little height, for a section among others. */
export const Compact: IStory = { args: { size: "compact" } };
