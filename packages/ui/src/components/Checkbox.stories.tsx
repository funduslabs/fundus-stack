import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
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

export const SelectAll: IStory = {
  render: function SelectAllStory() {
    const [selected, setSelected] = useState<string[]>(["read_file"]);
    const isAll = selected.length === TOOLS.length;
    return (
      <div className="flex flex-col gap-2">
        <Field label="All tools" orientation="horizontal">
          <Checkbox
            checked={isAll ? true : selected.length > 0 ? "indeterminate" : false}
            onCheckedChange={() => setSelected(isAll ? [] : [...TOOLS])}
          />
        </Field>
        <div className="ml-6 flex flex-col gap-2">
          {TOOLS.map((tool) => (
            <Field key={tool} label={tool} orientation="horizontal">
              <Checkbox
                checked={selected.includes(tool)}
                onCheckedChange={(checked) =>
                  setSelected(checked ? [...selected, tool] : selected.filter((t) => t !== tool))
                }
              />
            </Field>
          ))}
        </div>
      </div>
    );
  },
};
