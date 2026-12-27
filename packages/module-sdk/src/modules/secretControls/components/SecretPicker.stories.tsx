import type { Meta, StoryObj } from "@storybook/react-vite";
import { type JSX, useState } from "react";
import { fn } from "storybook/test";
import type { ISecretPickerEntry } from "../interfaces/ISecretPickerEntry.ts";
import type { ISecretPickerProps } from "../interfaces/ISecretPickerProps.ts";
import { SecretPicker } from "./SecretPicker.tsx";

const VAULT = "Ops vault";

/** The folders and secrets of the stories, by the path of their folder. */
const TREE: Record<string, readonly ISecretPickerEntry[]> = {
  "/": [
    { kind: "folder", path: "/", name: "mcp" },
    { kind: "folder", path: "/", name: "payments" },
    { kind: "secret", path: "/", name: "SLACK_BOT_TOKEN" },
  ],
  "/mcp": [{ kind: "secret", path: "/mcp", name: "GITHUB_TOKEN" }],
  "/payments": [
    { kind: "folder", path: "/payments", name: "db", sourceLabel: VAULT },
    { kind: "secret", path: "/payments", name: "STRIPE_API_KEY" },
  ],
  "/payments/db": [
    { kind: "secret", path: "/payments/db", name: "DATABASE_PASSWORD", sourceLabel: VAULT },
    { kind: "secret", path: "/payments/db", name: "DATABASE_URL", sourceLabel: VAULT },
    { kind: "secret", path: "/payments/db", name: "db-replica", sourceLabel: VAULT, isBindable: false },
    { kind: "folder", path: "/payments/db", name: "team keys", sourceLabel: VAULT, isBindable: false },
  ],
};

const RECENT = [
  { kind: "secret", path: "/payments", name: "STRIPE_API_KEY" },
  { kind: "secret", path: "/mcp", name: "GITHUB_TOKEN" },
] as const;

/** The secrets whose name contains the search, in every folder, as a product's search would find them. */
function searchTree(search: string): readonly ISecretPickerEntry[] {
  const words = search.trim().toUpperCase();
  return Object.values(TREE)
    .flat()
    .filter((entry) => entry.kind === "secret" && entry.name.toUpperCase().includes(words));
}

/** A picker over `TREE` that keeps its folder and search itself and reports to the args. */
function BrowsablePicker(args: ISecretPickerProps): JSX.Element {
  const [path, setPath] = useState(args.path);
  const [search, setSearch] = useState(args.search);
  function handlePathChange(nextPath: string): void {
    setPath(nextPath);
    args.onPathChange(nextPath);
  }
  function handleSearchChange(nextSearch: string): void {
    setSearch(nextSearch);
    args.onSearchChange(nextSearch);
  }
  const entries = search.trim() === "" ? (TREE[path] ?? []) : searchTree(search);
  return (
    <SecretPicker
      {...args}
      path={path}
      search={search}
      entries={entries}
      onPathChange={handlePathChange}
      onSearchChange={handleSearchChange}
    />
  );
}

const meta: Meta<typeof SecretPicker> = {
  title: "Secrets/SecretPicker",
  component: SecretPicker,
  decorators: [(Story) => <div className="w-[28rem]">{Story()}</div>],
  args: {
    path: "/",
    search: "",
    entries: [],
    recent: RECENT,
    onPathChange: fn(),
    onSearchChange: fn(),
    onSelect: fn(),
  },
  render: (args) => <BrowsablePicker {...args} />,
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** The root folder, with the recently used secrets on top. */
export const Default: IStory = {};

/** A folder that a secret source backs; the chosen secret has a check, an invalid name cannot be chosen. */
export const InFolder: IStory = {
  args: { path: "/payments/db", value: { path: "/payments/db", name: "DATABASE_PASSWORD" } },
};

/** Results of a search across folders, as path and name. */
export const Searching: IStory = { args: { search: "token" } };

/** The user may write to the folder. */
export const WithCreate: IStory = { args: { path: "/payments", canCreate: true, onCreate: fn() } };

/** The entries are on their way. */
export const Loading: IStory = {
  args: { recent: [], isLoading: true },
  render: (args) => <SecretPicker {...args} />,
};

/** A folder without secrets. */
export const EmptyFolder: IStory = {
  args: { path: "/archive", recent: [] },
  render: (args) => <SecretPicker {...args} />,
};

/** A search without results. */
export const NoResults: IStory = { args: { search: "nothing like this" } };

/** The secret source of the folder does not answer. */
export const SourceUnavailable: IStory = {
  args: { path: "/payments/db", recent: [], isSourceUnavailable: true },
  render: (args) => <SecretPicker {...args} />,
};

/** The secret source of the folder refuses the platform, e.g. its credential. */
export const SourceRefused: IStory = {
  args: { path: "/payments/db", recent: [], isSourceRefused: true },
  render: (args) => <SecretPicker {...args} />,
};

/** The product could not load the entries. */
export const WithError: IStory = {
  args: { recent: [], error: "The platform could not be reached." },
  render: (args) => <SecretPicker {...args} />,
};

/** The picker in German. */
export const InGerman: IStory = { args: { path: "/payments", canCreate: true }, globals: { language: "de" } };
