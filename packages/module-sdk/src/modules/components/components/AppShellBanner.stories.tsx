import type { Meta, StoryObj } from "@storybook/react-vite";
import { AppShellBanner } from "./AppShellBanner.tsx";
import { Button } from "./Button.tsx";
import { Code } from "./Code.tsx";

const meta: Meta<typeof AppShellBanner> = {
  title: "Layouts/AppShellBanner",
  component: AppShellBanner,
  parameters: { layout: "fullscreen" },
  args: {
    children: (
      <>
        Local modules for you only: <Code>invoices</Code> from http://localhost:5173
      </>
    ),
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** A state of the app with the button that ends it. */
export const WithAction: IStory = {
  args: {
    actions: (
      <Button size="sm" variant="secondary">
        Switch off
      </Button>
    ),
  },
};

/** Only the message. */
export const MessageOnly: IStory = {};

/** A long message wraps; the action stays at the end. */
export const Long: IStory = {
  args: {
    ...WithAction.args,
    children: (
      <>
        Local modules for you only: <Code>notes</Code> from http://localhost:5173, <Code>x-draft</Code> from
        https://127.0.0.1:4173, <Code>x-reports</Code> from http://localhost:5180
      </>
    ),
  },
};
