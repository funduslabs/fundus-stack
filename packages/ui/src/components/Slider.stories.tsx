import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Field } from "./Field.tsx";
import { Slider } from "./Slider.tsx";

const meta = {
  title: "Forms/Slider",
  component: Slider,
  decorators: [(Story) => <div className="w-72">{Story()}</div>],
  args: { defaultValue: [40], thumbLabels: ["Volume"] },
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const InField: Story = {
  render: function InFieldStory() {
    const [value, setValue] = useState([60]);
    return (
      <Field label="Rate limit" description={`${value[0]} requests per minute per user`}>
        <Slider value={value} onValueChange={setValue} min={10} max={200} step={10} />
      </Field>
    );
  },
};

export const Range: Story = {
  args: { defaultValue: [20, 80], thumbLabels: ["Minimum", "Maximum"] },
};

export const Disabled: Story = { args: { disabled: true } };
