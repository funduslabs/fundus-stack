import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { DatePicker } from "./DatePicker.tsx";
import { Field } from "./Field.tsx";

/** Placeholder for the required prop; each story below handles the change itself. */
function handleArgsValueChange(): void {}

const meta: Meta<typeof DatePicker> = {
  title: "Forms/DatePicker",
  component: DatePicker,
  decorators: [(Story) => <div className="w-72">{Story()}</div>],
  args: { value: "", onValueChange: handleArgsValueChange },
  render: function DatePickerStory(args) {
    const [value, setValue] = useState(args.value);
    return (
      <Field label="Expires on" description="Optional.">
        <DatePicker {...args} value={value} onValueChange={setValue} />
      </Field>
    );
  },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = { args: { value: "2027-01-31", isClearable: true } };

export const Empty: IStory = {};

/** Days before `min` cannot be chosen. */
export const WithFirstDay: IStory = { args: { value: "2027-01-20", min: "2027-01-15" } };

export const Disabled: IStory = { args: { value: "2027-01-31", disabled: true } };
