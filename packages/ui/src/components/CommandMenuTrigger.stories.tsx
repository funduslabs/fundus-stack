import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { action } from "storybook/actions";
import { CommandMenu } from "./CommandMenu.tsx";
import { CommandMenuTrigger, useCommandMenuShortcut } from "./CommandMenuTrigger.tsx";

const meta = {
  title: "Overlays/CommandMenuTrigger",
  component: CommandMenuTrigger,
  args: { label: "Search or run a command", onClick: action("click") },
} satisfies Meta<typeof CommandMenuTrigger>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The keys of the platform: ⌘K on Apple devices, Ctrl+K elsewhere. */
export const Default: Story = {};

export const WithOtherKeys: Story = { args: { shortcut: ["/"] } };

/** Reports the page an item goes to. */
const go = (page: string) => () => action("select")(page);

function Palette({ label }: { label: string }) {
  const [open, setOpen] = useState(false);
  useCommandMenuShortcut(() => setOpen((current) => !current));
  return (
    <>
      <CommandMenuTrigger label={label} onClick={() => setOpen(true)} />
      <CommandMenu
        open={open}
        onOpenChange={setOpen}
        groups={[
          {
            id: "pages",
            heading: "Go to",
            items: [
              { id: "home", label: "Home", icon: "home", onSelect: go("home") },
              { id: "users", label: "Users", icon: "users", onSelect: go("users") },
            ],
          },
        ]}
      />
    </>
  );
}

/** Opens the menu on click and on ⌘K or Ctrl+K anywhere on the page. */
export const WithMenu: Story = { render: ({ label }) => <Palette label={label} /> };
