import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FeatureOffInDemo } from "./FeatureOffInDemo.tsx";

const meta: Meta<typeof FeatureOffInDemo> = {
  title: "Feedback/FeatureOffInDemo",
  component: FeatureOffInDemo,
  args: { feature: "Import files", contactUrl: "https://example.com/contact", onContact: fn() },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

export const WithoutLink: IStory = { args: { contactUrl: undefined } };

export const WithoutFeature: IStory = { args: { feature: undefined } };

export const Inline: IStory = { args: { variant: "inline" } };

export const InlineWithoutLink: IStory = { args: { variant: "inline", contactUrl: undefined } };

export const InGerman: IStory = {
  args: { feature: "Dateien importieren" },
  globals: { language: "de" },
};
