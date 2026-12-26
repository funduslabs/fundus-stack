import type { Meta, StoryObj } from "@storybook/react-vite";
import { type JSX, useState } from "react";
import { Checkbox } from "./Checkbox.tsx";
import { Field } from "./Field.tsx";

const meta: Meta<typeof Checkbox> = {
  title: "Forms/Checkbox",
  component: Checkbox,
  args: { "aria-label": "Select" },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

export const States: IStory = {
  render: () => (
    <div className="flex items-center gap-4">
      <Checkbox aria-label="Unchecked" />
      <Checkbox aria-label="Checked" defaultChecked />
      <Checkbox aria-label="Indeterminate" checked="indeterminate" />
      <Checkbox aria-label="Disabled" disabled />
      <Checkbox aria-label="Disabled and checked" disabled defaultChecked />
    </div>
  ),
};

export const WithLabel: IStory = {
  render: () => (
    <Field label="I have read the data processing terms" orientation="horizontal">
      <Checkbox />
    </Field>
  ),
};

const TOOLS = ["read_file", "search_code", "create_issue"] as const;

interface IToolCheckboxProps {
  /** The tool this checkbox selects. */
  readonly tool: string;
  /** The tools selected now. */
  readonly selected: readonly string[];
  /** Receives the tools selected after a change. */
  readonly onSelectedChange: (selected: readonly string[]) => void;
}

function ToolCheckbox({ tool, selected, onSelectedChange }: IToolCheckboxProps): JSX.Element {
  function handleCheckedChange(checked: boolean | "indeterminate"): void {
    onSelectedChange(checked === false ? selected.filter((t) => t !== tool) : [...selected, tool]);
  }

  return (
    <Field label={tool} orientation="horizontal">
      <Checkbox checked={selected.includes(tool)} onCheckedChange={handleCheckedChange} />
    </Field>
  );
}

function SelectAllExample(): JSX.Element {
  const [selected, setSelected] = useState<readonly string[]>(["read_file"]);
  const isAll = selected.length === TOOLS.length;

  function handleCheckedChange(): void {
    setSelected(isAll ? [] : [...TOOLS]);
  }

  function handleSelectedChange(nextSelected: readonly string[]): void {
    setSelected(nextSelected);
  }

  return (
    <div className="flex flex-col gap-2">
      <Field label="All tools" orientation="horizontal">
        <Checkbox
          checked={isAll ? true : selected.length > 0 ? "indeterminate" : false}
          onCheckedChange={handleCheckedChange}
        />
      </Field>
      <div className="ml-6 flex flex-col gap-2">
        {TOOLS.map((tool) => (
          <ToolCheckbox key={tool} tool={tool} selected={selected} onSelectedChange={handleSelectedChange} />
        ))}
      </div>
    </div>
  );
}

export const SelectAll: IStory = {
  render: () => <SelectAllExample />,
};
