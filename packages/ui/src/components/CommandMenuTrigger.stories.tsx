import type { Meta, StoryObj } from "@storybook/react-vite";
import { type JSX, useState } from "react";
import { action } from "storybook/actions";
import { fn } from "storybook/test";
import { CommandMenu } from "./CommandMenu.tsx";
import { useCommandMenuShortcut } from "../hooks/useCommandMenuShortcut.ts";
import type { ICommandMenuItem } from "../interfaces/ICommandMenuItem.ts";
import { CommandMenuTrigger } from "./CommandMenuTrigger.tsx";

const meta: Meta<typeof CommandMenuTrigger> = {
  title: "Overlays/CommandMenuTrigger",
  component: CommandMenuTrigger,
  args: { label: "Search or run a command", onClick: fn() },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** The keys of the platform: ⌘K on Apple devices, Ctrl+K elsewhere. */
export const Default: IStory = {};

export const WithOtherKeys: IStory = { args: { shortcut: ["/"] } };

interface IPaletteProps {
  /** The text of the trigger. */
  readonly label: string;
}

function Palette({ label }: IPaletteProps): JSX.Element {
  const [isOpen, setOpen] = useState(false);
  const [page, setPage] = useState<string>();
  function handleToggle(): void {
    setOpen((isCurrent) => !isCurrent);
  }
  useCommandMenuShortcut(handleToggle);
  function handleClick(): void {
    setOpen(true);
  }
  function handleOpenChange(isNextOpen: boolean): void {
    setOpen(isNextOpen);
  }
  /** Reports the page an item goes to, in the actions panel and below the trigger. */
  function item(id: string, label: string, icon: string): ICommandMenuItem {
    function handleSelect(): void {
      action("select")(id);
      setPage(id);
    }
    return { id, label, icon, onSelect: handleSelect };
  }
  return (
    <>
      <CommandMenuTrigger label={label} onClick={handleClick} />
      <output className="ml-3 text-sm text-fg-muted">{page && `Went to ${page}`}</output>
      <CommandMenu
        open={isOpen}
        onOpenChange={handleOpenChange}
        groups={[
          {
            id: "pages",
            heading: "Go to",
            items: [item("home", "Home", "home"), item("users", "Users", "users")],
          },
        ]}
      />
    </>
  );
}

/** Opens the menu on click and on ⌘K or Ctrl+K anywhere on the page. */
export const WithMenu: IStory = { render: ({ label }) => <Palette label={label} /> };
