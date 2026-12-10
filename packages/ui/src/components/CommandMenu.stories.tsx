import type { Meta, StoryObj } from "@storybook/react-vite";
import { action } from "storybook/actions";
import { CommandMenu, type CommandMenuGroup } from "./CommandMenu.tsx";

const select = (id: string) => () => action("select")(id);

const actions: CommandMenuGroup = {
  id: "actions",
  heading: "Actions",
  items: [
    {
      id: "invite",
      label: "Invite user",
      icon: "user",
      keywords: ["add", "new"],
      onSelect: select("invite"),
    },
    { id: "create-team", label: "Create team", icon: "users", onSelect: select("create-team") },
    { id: "create-webhook", label: "Create webhook", icon: "webhook", onSelect: select("create-webhook") },
  ],
};

const pages: CommandMenuGroup = {
  id: "pages",
  heading: "Go to",
  items: [
    { id: "home", label: "Home", icon: "home", shortcut: ["G", "H"], onSelect: select("home") },
    { id: "users", label: "Users", icon: "users", shortcut: ["G", "U"], onSelect: select("users") },
    { id: "roles", label: "Roles", icon: "shield", onSelect: select("roles") },
    {
      id: "notebooks",
      label: "Notebooks",
      description: "Notes",
      icon: "book",
      onSelect: select("notebooks"),
    },
  ],
};

/** Server results: already matching the search, so the menu shows them as they are. */
const users: CommandMenuGroup = {
  id: "users",
  heading: "Users",
  shouldFilter: false,
  items: [
    {
      id: "usr_ada",
      label: "Ada Lovelace",
      description: "ada@acme.example",
      icon: "user",
      onSelect: select("ada"),
    },
    {
      id: "usr_alan",
      label: "Alan Turing",
      description: "alan@acme.example",
      icon: "user",
      onSelect: select("alan"),
    },
  ],
};

const meta = {
  title: "Overlays/CommandMenu",
  component: CommandMenu,
  args: { open: true, onOpenChange: action("openChange"), groups: [actions, pages] },
  parameters: { layout: "centered" },
} satisfies Meta<typeof CommandMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Actions and pages, filtered by what the user types. */
export const Open: Story = {};

/** The search found users on the server; the static items are filtered locally. */
export const WithSearchResults: Story = {
  args: { search: "a", groups: [actions, pages, users] },
};

/** A server search is still running: the footer says so instead of "No results". */
export const Searching: Story = {
  args: { search: "zz", loading: true },
};

export const NoResults: Story = {
  args: { search: "nothing matches this" },
};

export const InGerman: Story = {
  args: {
    labels: {
      title: "Befehlsmenü",
      placeholder: "Suchen oder Befehl eingeben …",
      empty: "Keine Ergebnisse.",
      searching: "Suche läuft …",
      navigate: "zum Bewegen",
      select: "zum Auswählen",
      close: "zum Schließen",
    },
  },
};
