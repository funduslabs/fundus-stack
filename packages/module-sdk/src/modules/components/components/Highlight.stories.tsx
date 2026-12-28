import type { Meta, StoryObj } from "@storybook/react-vite";
import { Highlight } from "./Highlight.tsx";

const meta: Meta<typeof Highlight> = {
  title: "Components/Highlight",
  component: Highlight,
  args: { text: "Reads who may do what, for internal and external audits.", search: "ternal" },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Matches: IStory = {};

export const WithoutSearch: IStory = { args: { search: "" } };
