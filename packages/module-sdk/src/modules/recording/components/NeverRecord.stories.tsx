import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../../components/components/Button.tsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "../../components/components/Dialog.tsx";
import { NeverRecord } from "./NeverRecord.tsx";

const meta: Meta<typeof NeverRecord> = {
  title: "Recording/NeverRecord",
  component: NeverRecord,
  args: { children: <p>The new client secret is shown here.</p> },
};

export default meta;
type Story = StoryObj<typeof NeverRecord>;

export const Default: Story = {};

/** The dialog renders at the end of the page and has the mark too. */
export const WithDialog: Story = {
  args: {
    children: (
      <Dialog defaultOpen>
        <DialogTrigger asChild>
          <Button>Show Secret</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Client Secret</DialogTitle>
          <DialogDescription>Copy it now. It is shown only once.</DialogDescription>
        </DialogContent>
      </Dialog>
    ),
  },
};
