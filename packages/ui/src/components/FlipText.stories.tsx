import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { Button } from "./Button.tsx";
import { FlipText } from "./FlipText.tsx";

const meta = {
  title: "Components/FlipText",
  component: FlipText,
  args: { value: "Notes" },
} satisfies Meta<typeof FlipText>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const products = ["Notes", "MCP Gateway", "Connector", "All products"];

function Switcher() {
  const [index, setIndex] = useState(0);
  return (
    <div className="flex items-center gap-4">
      <Button onClick={() => setIndex((index + products.length - 1) % products.length)}>
        Previous product
      </Button>
      <Button onClick={() => setIndex((index + 1) % products.length)}>Next product</Button>
      <FlipText value={products[index] ?? ""} order={index} className="gap-0.5 text-md font-medium">
        {products[index]}
        <ChevronDown className="size-4 text-fg-subtle" aria-hidden="true" />
      </FlipText>
    </div>
  );
}

/** The label, with its chevron, turns up to the next product and down to the previous one. */
export const Turning: Story = {
  render: () => <Switcher />,
};
