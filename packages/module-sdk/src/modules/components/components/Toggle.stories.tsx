import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlignCenter, AlignLeft, AlignRight, Archive, Bold, Italic, Underline } from "lucide-react";
import { Toggle, ToggleGroup, ToggleGroupItem } from "./Toggle.tsx";

const meta: Meta<typeof Toggle> = {
  title: "Components/Toggle",
  component: Toggle,
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {
  render: () => (
    <Toggle defaultPressed>
      <Archive /> Show archived
    </Toggle>
  ),
};

export const IconOnly: IStory = {
  render: () => (
    <Toggle aria-label="Bold">
      <Bold />
    </Toggle>
  ),
};

export const Multiple: IStory = {
  render: () => (
    <ToggleGroup type="multiple" aria-label="Text style" defaultValue={["bold"]}>
      <ToggleGroupItem value="bold" aria-label="Bold">
        <Bold />
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Italic">
        <Italic />
      </ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="Underline">
        <Underline />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
};

export const Single: IStory = {
  render: () => (
    <ToggleGroup type="single" aria-label="Alignment" defaultValue="left">
      <ToggleGroupItem value="left" aria-label="Align left">
        <AlignLeft />
      </ToggleGroupItem>
      <ToggleGroupItem value="center" aria-label="Align center">
        <AlignCenter />
      </ToggleGroupItem>
      <ToggleGroupItem value="right" aria-label="Align right">
        <AlignRight />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
};
