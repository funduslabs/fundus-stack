import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { action } from "storybook/actions";
import { CommandMenu } from "./CommandMenu.tsx";
import { CommandMenuTrigger, useCommandMenuShortcut } from "./CommandMenuTrigger.tsx";

const meta: Meta<typeof CommandMenuTrigger> = {
  title: "Overlays/CommandMenuTrigger",
  component: CommandMenuTrigger,
  args: { label: "Search or run a command", onClick: action("click") },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** The keys of the platform: ⌘K on Apple devices, Ctrl+K elsewhere. */
export const Default: IStory = {};

export const WithOtherKeys: IStory = { args: { shortcut: ["/"] } };

function Palette({ label }: { label: string }) {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState<string>();
  useCommandMenuShortcut(() => setOpen((current) => !current));
  /** Reports the page an item goes to, in the actions panel and below the trigger. */
  const go = (target: string) => () => {
    action("select")(target);
    setPage(target);
  };
  return (
    <>
      <CommandMenuTrigger label={label} onClick={() => setOpen(true)} />
      <output className="ml-3 text-sm text-fg-muted">{page && `Went to ${page}`}</output>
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
export const WithMenu: IStory = { render: ({ label }) => <Palette label={label} /> };
