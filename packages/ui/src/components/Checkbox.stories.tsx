import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Checkbox } from "./Checkbox.tsx";
import { Field } from "./Field.tsx";

const meta = {
  title: "Forms/Checkbox",
  component: Checkbox,
  args: { "aria-label": "Select" },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const States: Story = {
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

export const WithLabel: Story = {
  render: () => (
    <Field label="I have read the data processing terms" orientation="horizontal">
      <Checkbox />
    </Field>
  ),
};

const tools = ["read_file", "search_code", "create_issue"] as const;

export const SelectAll: Story = {
  render: function SelectAllStory() {
    const [selected, setSelected] = useState<string[]>(["read_file"]);
    const all = selected.length === tools.length;
    return (
      <div className="flex flex-col gap-2">
        <Field label="All tools" orientation="horizontal">
          <Checkbox
            checked={all ? true : selected.length > 0 ? "indeterminate" : false}
            onCheckedChange={() => setSelected(all ? [] : [...tools])}
          />
        </Field>
        <div className="ml-6 flex flex-col gap-2">
          {tools.map((tool) => (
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
