import type { Meta, StoryObj } from "@storybook/react-vite";
import type { JSX } from "react";
import { Badge } from "./Badge.tsx";
import { Button } from "./Button.tsx";
import { Code } from "./Code.tsx";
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

const meta: Meta<typeof Sheet> = {
  title: "Overlays/Sheet",
  component: Sheet,
};

export default meta;
type IStory = StoryObj<typeof meta>;

interface IRequestSheetProps {
  /** Whether the sheet is open on the first render. */
  readonly isDefaultOpen?: boolean;
  /** The edge of the screen the sheet slides in from. */
  readonly side?: "left" | "right" | "bottom";
}

function RequestSheet({ isDefaultOpen = false, side = "right" }: IRequestSheetProps): JSX.Element {
  return (
    <Sheet defaultOpen={isDefaultOpen}>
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

export const Right: IStory = { render: () => <RequestSheet /> };
export const Left: IStory = { render: () => <RequestSheet side="left" /> };
export const Bottom: IStory = { render: () => <RequestSheet side="bottom" /> };
export const Open: IStory = { tags: ["!autodocs"], render: () => <RequestSheet isDefaultOpen /> };
