import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "./Input.tsx";
import { Label } from "./Label.tsx";

const meta: Meta<typeof Label> = {
  title: "Forms/Label",
  component: Label,
  args: { htmlFor: "endpoint", children: "Endpoint" },
  render: (args) => (
    <div className="flex w-80 flex-col gap-1.5">
      <Label {...args} />
      <Input id="endpoint" placeholder="https://" />
    </div>
  ),
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

/** Marks a required field; the mark is hidden from screen readers, which read `required` from the control. */
export const Required: IStory = { args: { required: true } };
