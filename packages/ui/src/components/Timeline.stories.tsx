import type { Meta, StoryObj } from "@storybook/react-vite";
import { Check, Pencil, ShieldAlert, UserPlus } from "lucide-react";
import { Timeline } from "./Timeline.tsx";

const meta = {
  title: "Data display/Timeline",
  component: Timeline,
  decorators: [(Story) => <div className="w-[28rem]">{Story()}</div>],
  args: {
    items: [
      {
        id: "1",
        title: (
          <>
            <strong className="font-medium">Grace Hopper</strong> approved access to{" "}
            <strong className="font-medium">warehouse</strong>
          </>
        ),
        description: "Valid for 8 hours. Justification: quarterly report.",
        time: "2 min ago",
        dateTime: "2026-11-27T14:58:00Z",
        icon: <Check />,
        tone: "success",
      },
      {
        id: "2",
        title: "Policy “No write tools on weekends” blocked a call",
        description: "release-bot tried create_pull_request on github-production.",
        time: "1 h ago",
        icon: <ShieldAlert />,
        tone: "danger",
      },
      {
        id: "3",
        title: "Alan Turing edited the policy",
        time: "Yesterday",
        icon: <Pencil />,
      },
      {
        id: "4",
        title: "Ada Lovelace invited 3 members",
        time: "Mon",
        icon: <UserPlus />,
        tone: "accent",
      },
    ],
  },
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
