import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./Button.tsx";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./Dialog.tsx";
import { Field } from "./Field.tsx";
import { Input } from "./Input.tsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./Select.tsx";
import { Textarea } from "./Textarea.tsx";

const meta: Meta<typeof Dialog> = {
  title: "Overlays/Dialog",
  component: Dialog,
};

export default meta;
type IStory = StoryObj<typeof meta>;

function NewServerDialog({ defaultOpen = false }: { defaultOpen?: boolean }) {
  return (
    <Dialog defaultOpen={defaultOpen}>
      <DialogTrigger asChild>
        <Button variant="primary">New server</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Connect an MCP server</DialogTitle>
          <DialogDescription>
            Tools of this server become available to the tenant after review.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="flex flex-col gap-4">
          <Field label="Name" required>
            <Input placeholder="github-production" />
          </Field>
          <Field label="Endpoint URL" required description="Streamable HTTP endpoint of the server.">
            <Input type="url" placeholder="https://" />
          </Field>
          <Field label="Authentication">
            <Select defaultValue="oauth">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="oauth">OAuth 2.1 (per user)</SelectItem>
                <SelectItem value="token">Service token</SelectItem>
                <SelectItem value="none">None</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Notes">
            <Textarea placeholder="Optional" />
          </Field>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button>Cancel</Button>
          </DialogClose>
          <Button variant="primary">Connect server</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export const Default: IStory = { render: () => <NewServerDialog /> };

export const Open: IStory = { tags: ["!autodocs"], render: () => <NewServerDialog defaultOpen /> };

/** The close button's name follows the language of the page. */
export const OpenInGerman: IStory = { ...Open, globals: { language: "de" } };

export const Small: IStory = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Rename</Button>
      </DialogTrigger>
      <DialogContent size="sm" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>Rename policy</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <Field label="Name" isLabelHidden>
            <Input defaultValue="Block write tools on weekends" />
          </Field>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button>Cancel</Button>
          </DialogClose>
          <Button variant="primary">Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};
