import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "./Badge.tsx";
import { Code } from "./Code.tsx";
import { CopyButton } from "./CopyButton.tsx";
import { DescriptionList } from "./DescriptionList.tsx";

const meta: Meta<typeof DescriptionList> = {
  title: "Data display/DescriptionList",
  component: DescriptionList,
  decorators: [(Story) => <div className="w-[28rem]">{Story()}</div>],
  args: {
    items: [
      {
        term: "Status",
        details: (
          <Badge tone="success" hasDot>
            Healthy
          </Badge>
        ),
      },
      {
        term: "Server ID",
        details: (
          <span className="flex items-center gap-1">
            <Code>srv_01JD8Z6K4M2Q</Code>
            <CopyButton value="srv_01JD8Z6K4M2Q" label="Copy server ID" className="size-6" />
          </span>
        ),
      },
      { term: "Transport", details: "Streamable HTTP" },
      { term: "Authentication", details: "OAuth 2.1, per user" },
      { term: "Owner", details: "Platform team" },
      { term: "Created", details: "12 Nov 2026" },
    ],
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Horizontal: IStory = {};
export const Vertical: IStory = { args: { orientation: "vertical" } };
