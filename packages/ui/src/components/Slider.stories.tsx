import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Field } from "./Field.tsx";
import { Slider } from "./Slider.tsx";

const meta: Meta<typeof Slider> = {
  title: "Forms/Slider",
  component: Slider,
  decorators: [(Story) => <div className="w-72">{Story()}</div>],
  args: { defaultValue: [40], thumbLabels: ["Volume"] },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

export const InField: IStory = {
  render: function InFieldStory() {
    const [value, setValue] = useState([60]);

    function handleValueChange(nextValue: number[]): void {
      setValue(nextValue);
    }

    return (
      <Field label="Rate limit" description={`${value[0]} requests per minute per user`}>
        <Slider value={value} onValueChange={handleValueChange} min={10} max={200} step={10} />
      </Field>
    );
  },
};

export const Range: IStory = {
  args: { defaultValue: [20, 80], thumbLabels: ["Minimum", "Maximum"] },
};

export const Disabled: IStory = { args: { disabled: true } };
