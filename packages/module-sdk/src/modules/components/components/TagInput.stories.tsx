import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Field } from "./Field.tsx";
import { TagInput } from "./TagInput.tsx";

const ROLES = ["Admin", "Auditor", "Billing manager", "Developer", "Support agent"] as const;

/** Placeholder for the required prop; the stories below handle the change themselves. */
function handleArgsValuesChange(): void {}

const meta: Meta<typeof TagInput> = {
  title: "Forms/TagInput",
  component: TagInput,
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
  args: {
    options: ROLES.map((role) => ({ value: role, label: role, disabled: role === "Admin" })),
    values: ["Auditor", "Developer"],
    onValuesChange: handleArgsValuesChange,
    placeholder: "Add roles",
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {
  render: function DefaultStory(args) {
    const [values, setValues] = useState(args.values);
    return (
      <Field label="Roles" description="What the members of the team may do.">
        <TagInput {...args} values={values} onValuesChange={setValues} />
      </Field>
    );
  },
};

export const Empty: IStory = {
  ...Default,
  args: { values: [] },
};

/** The user can also add a role that is not in the list. */
export const WithOwnText: IStory = {
  ...Default,
  args: { canAddText: true, values: ["Auditor", "Release manager"] },
};

export const Disabled: IStory = {
  ...Default,
  args: { disabled: true },
};
