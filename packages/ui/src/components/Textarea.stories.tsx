import type { Meta, StoryObj } from "@storybook/react-vite";
import { Textarea } from "./Textarea.tsx";

const meta: Meta<typeof Textarea> = {
  title: "Forms/Textarea",
  component: Textarea,
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
  args: { "aria-label": "Description", placeholder: "Describe what this server is for." },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

/** Grows with its text instead of scrolling. */
export const AutoResize: IStory = { args: { shouldAutoResize: true } };

export const Invalid: IStory = { args: { "aria-invalid": true, defaultValue: "?" } };

export const Disabled: IStory = { args: { disabled: true, defaultValue: "Locked by policy" } };
