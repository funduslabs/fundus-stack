import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import type { IComboboxOption } from "../interfaces/IComboboxOption.ts";
import { Avatar } from "./Avatar.tsx";
import { Combobox } from "./Combobox.tsx";
import { Field } from "./Field.tsx";

const PEOPLE = [
  { name: "Ada Lovelace", email: "ada@example.com" },
  { name: "Alan Turing", email: "alan@example.com" },
  { name: "Grace Hopper", email: "grace@example.com" },
  { name: "Margaret Hamilton", email: "margaret@example.com" },
  { name: "Ken Thompson", email: "ken@example.com" },
  { name: "Barbara Liskov", email: "barbara@example.com" },
] as const;

function people(): readonly IComboboxOption[] {
  return PEOPLE.map((person) => ({
    value: person.email,
    label: person.name,
    description: person.email,
    keywords: [person.email],
    icon: <Avatar name={person.name} size="sm" />,
  }));
}

/** Placeholder for the required prop; each story below handles the change itself. */
function handleArgsValueChange(): void {}

const meta: Meta<typeof Combobox> = {
  title: "Forms/Combobox",
  component: Combobox,
  decorators: [(Story) => <div className="w-72">{Story()}</div>],
  args: { options: people(), value: null, onValueChange: handleArgsValueChange },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {
  render: function DefaultStory(args) {
    const [value, setValue] = useState<string | null>("grace@example.com");

    function handleValueChange(nextValue: string | null): void {
      setValue(nextValue);
    }

    return (
      <Field label="Approver" description="Receives approval requests for this server.">
        <Combobox
          {...args}
          value={value}
          onValueChange={handleValueChange}
          searchPlaceholder="Search people…"
        />
      </Field>
    );
  },
};

export const Empty: IStory = {
  render: function EmptyStory(args) {
    const [value, setValue] = useState<string | null>(null);

    function handleValueChange(nextValue: string | null): void {
      setValue(nextValue);
    }

    return (
      <Combobox
        {...args}
        aria-label="Owner"
        placeholder="Assign an owner"
        isClearable
        value={value}
        onValueChange={handleValueChange}
      />
    );
  },
};
