import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "./Badge.tsx";
import { Button } from "./Button.tsx";
import { DescriptionList } from "./DescriptionList.tsx";
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./Sheet.tsx";
import { Code } from "./Typography.tsx";

const meta = {
  title: "Overlays/Sheet",
  component: Sheet,
} satisfies Meta<typeof Sheet>;

export default meta;
type Story = StoryObj<typeof meta>;

function RequestSheet({
  defaultOpen = false,
  side = "right",
}: {
  defaultOpen?: boolean;
  side?: "left" | "right" | "bottom";
}) {
  return (
    <Sheet defaultOpen={defaultOpen}>
      <SheetTrigger asChild>
        <Button>View request</Button>
      </SheetTrigger>
      <SheetContent side={side}>
        <SheetHeader>
          <SheetTitle>Tool call blocked</SheetTitle>
          <SheetDescription>github-production · create_pull_request</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <DescriptionList
            items={[
              { term: "Decision", details: <Badge tone="danger">Blocked</Badge> },
              { term: "Policy", details: "No write tools outside business hours" },
              { term: "Agent", details: "release-bot" },
              { term: "On behalf of", details: "ada@example.com" },
              { term: "Request ID", details: <Code>req_01JD9A2B3C</Code> },
              { term: "Time", details: "Today, 23:14" },
            ]}
          />
        </SheetBody>
        <SheetFooter>
          <SheetClose asChild>
            <Button>Close</Button>
          </SheetClose>
          <Button variant="primary">Create exception</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export const Right: Story = { render: () => <RequestSheet /> };
export const Left: Story = { render: () => <RequestSheet side="left" /> };
export const Bottom: Story = { render: () => <RequestSheet side="bottom" /> };
export const Open: Story = { tags: ["!autodocs"], render: () => <RequestSheet defaultOpen /> };
