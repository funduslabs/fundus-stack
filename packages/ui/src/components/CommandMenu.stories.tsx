import type { Meta, StoryObj } from "@storybook/react-vite";
import { action } from "storybook/actions";
import type { ICommandMenuGroup } from "../interfaces/ICommandMenuGroup.ts";
import type { ICommandMenuItem } from "../interfaces/ICommandMenuItem.ts";
import { CommandMenu } from "./CommandMenu.tsx";

const ACTION_ITEMS = [
  { id: "invite", label: "Invite user", icon: "user", keywords: ["add", "new"] },
  { id: "create-team", label: "Create team", icon: "users" },
  { id: "create-webhook", label: "Create webhook", icon: "webhook" },
] as const;

const PAGE_ITEMS = [
  { id: "home", label: "Home", icon: "home", shortcut: ["G", "H"] },
  { id: "users", label: "Users", icon: "users", shortcut: ["G", "U"] },
  { id: "roles", label: "Roles", icon: "shield" },
  { id: "notebooks", label: "Notebooks", description: "Notes", icon: "book" },
  { id: "regions", label: "Regions", description: "Zürich, São Paulo", icon: "globe" },
] as const;

const USER_ITEMS = [
  { id: "usr_ada", label: "Ada Lovelace", description: "ada@acme.example", icon: "user" },
  { id: "usr_alan", label: "Alan Turing", description: "alan@acme.example", icon: "user" },
] as const;

/** Gives every item an `onSelect` that logs the item's id in the Actions panel. */
function selectable(items: readonly Omit<ICommandMenuItem, "onSelect">[]): readonly ICommandMenuItem[] {
  return items.map((item) => {
    function handleSelect(): void {
      action("select")(item.id);
    }
    return { ...item, onSelect: handleSelect };
  });
}

function actions(): ICommandMenuGroup {
  return { id: "actions", heading: "Actions", items: selectable(ACTION_ITEMS) };
}

function pages(): ICommandMenuGroup {
  return { id: "pages", heading: "Go to", items: selectable(PAGE_ITEMS) };
}

/** Server results: already matching the search, so the menu shows them as they are. */
function users(): ICommandMenuGroup {
  return { id: "users", heading: "Users", shouldFilter: false, items: selectable(USER_ITEMS) };
}

function handleOpenChange(isOpen: boolean): void {
  action("openChange")(isOpen);
}

const meta: Meta<typeof CommandMenu> = {
  title: "Overlays/CommandMenu",
  component: CommandMenu,
  args: { open: true, onOpenChange: handleOpenChange, groups: [actions(), pages()] },
  parameters: { layout: "centered" },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** Actions and pages, filtered by what the user types. */
export const Open: IStory = {};

/** The search found users on the server; the static items are filtered locally. */
export const WithSearchResults: IStory = {
  args: { search: "a", groups: [actions(), pages(), users()] },
};

/** A server search is still running: the footer says so instead of "No results". */
export const Searching: IStory = {
  args: { search: "zz", isLoading: true },
};

export const NoResults: IStory = {
  args: { search: "nothing matches this" },
};

/** The kit's own texts follow the language of the page (the toolbar's "Language"). */
export const InGerman: IStory = {
  globals: { language: "de" },
};
