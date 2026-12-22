import type { Meta, StoryObj } from "@storybook/react-vite";
import { type JSX, useState } from "react";
import { fn } from "storybook/test";
import type { IPrincipalCandidate } from "../interfaces/IPrincipalCandidate.ts";
import type { IPrincipalPickerProps } from "../interfaces/IPrincipalPickerProps.ts";
import type { IPrincipalReference } from "../interfaces/IPrincipalReference.ts";
import { PrincipalPicker } from "./PrincipalPicker.tsx";

const CANDIDATES = [
  { type: "users", id: "amara", name: "Amara Okafor", detail: "amara@kestrel.example" },
  { type: "users", id: "lukas", name: "Lukas Brandt", detail: "lukas@kestrel.example" },
  { type: "teams", id: "platform", name: "Platform", detail: "Runs the clusters" },
  { type: "service-accounts", id: "deploy", name: "Deploy bot", detail: "" },
] as const satisfies readonly IPrincipalCandidate[];

/** A picker over `CANDIDATES` that keeps kind, search and choice itself and reports to the args. */
function SearchablePicker(args: IPrincipalPickerProps): JSX.Element {
  const [type, setType] = useState(args.type);
  const [search, setSearch] = useState(args.search);
  const [selected, setSelected] = useState(args.selected);
  function handleSelectedChange(next: Map<string, IPrincipalReference>): void {
    setSelected(next);
    args.onSelectedChange(next);
  }
  return (
    <PrincipalPicker
      {...args}
      type={type}
      onTypeChange={setType}
      search={search}
      onSearchChange={setSearch}
      selected={selected}
      onSelectedChange={handleSelectedChange}
      candidates={args.candidates.filter(
        (candidate) =>
          candidate.type === type && candidate.name.toLowerCase().includes(search.trim().toLowerCase()),
      )}
    />
  );
}

const meta: Meta<typeof PrincipalPicker> = {
  title: "Access/PrincipalPicker",
  component: PrincipalPicker,
  decorators: [(Story) => <div className="w-[28rem]">{Story()}</div>],
  args: {
    types: ["users", "teams", "service-accounts"],
    type: "users",
    onTypeChange: fn(),
    search: "",
    onSearchChange: fn(),
    candidates: CANDIDATES,
    selected: new Map(),
    onSelectedChange: fn(),
  },
  render: (args) => <SearchablePicker {...args} />,
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** One kind at a time, searched by name. */
export const Default: IStory = {};

/** Who has it already shows as chosen and cannot be changed. */
export const WithExcluded: IStory = { args: { excluded: new Set(["users:amara"]) } };

/** One kind only: no switch. */
export const OneKind: IStory = { args: { types: ["users"] } };

/** More candidates than one page. */
export const WithMore: IStory = { args: { hasMore: true, onLoadMore: fn() } };

/** The candidates are on their way. */
export const Loading: IStory = { args: { isLoading: true } };

/** Nobody matches. */
export const Empty: IStory = { args: { candidates: [] } };

/** The candidates could not be read. */
export const Failed: IStory = { args: { error: "You may not list users.", onRetry: fn() } };

/** The texts in German. */
export const InGerman: IStory = { globals: { language: "de" } };
