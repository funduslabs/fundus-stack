import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronDown } from "lucide-react";
import { type JSX, useState } from "react";
import { Button } from "./Button.tsx";
import { FlipText } from "./FlipText.tsx";

const meta: Meta<typeof FlipText> = {
  title: "Components/FlipText",
  component: FlipText,
  args: { value: "Notes" },
};

export default meta;
type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

const PRODUCTS = ["Notes", "MCP Gateway", "Connector", "All products"] as const;

function Switcher(): JSX.Element {
  const [index, setIndex] = useState(0);

  function handlePreviousClick(): void {
    setIndex((index + PRODUCTS.length - 1) % PRODUCTS.length);
  }

  function handleNextClick(): void {
    setIndex((index + 1) % PRODUCTS.length);
  }

  return (
    <div className="flex items-center gap-4">
      <Button onClick={handlePreviousClick}>Previous product</Button>
      <Button onClick={handleNextClick}>Next product</Button>
      <FlipText value={PRODUCTS[index] ?? ""} order={index} className="gap-0.5 text-md font-medium">
        {PRODUCTS[index]}
        <ChevronDown className="size-4 text-fg-subtle" aria-hidden="true" />
      </FlipText>
    </div>
  );
}

/** The label, with its chevron, turns up to the next product and down to the previous one. */
export const Turning: IStory = {
  render: () => <Switcher />,
};
