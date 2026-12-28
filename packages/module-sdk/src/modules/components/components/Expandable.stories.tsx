import type { Meta, StoryObj } from "@storybook/react-vite";
import { type JSX, useState } from "react";
import type { IExpandableProps } from "../interfaces/IExpandableProps.ts";
import { Button } from "./Button.tsx";
import { Expandable } from "./Expandable.tsx";

const meta: Meta<typeof Expandable> = {
  title: "Components/Expandable",
  component: Expandable,
  args: { isOpen: false, children: "Design, Engineering and Support" },
};

export default meta;
type IStory = StoryObj<typeof meta>;

/** A button that unfolds the content. */
function WithButton(props: IExpandableProps): JSX.Element {
  const [isOpen, setIsOpen] = useState(props.isOpen);
  function handleClick(): void {
    setIsOpen(!isOpen);
  }
  return (
    <div className="flex flex-col items-start">
      <Button aria-expanded={isOpen} onClick={handleClick}>
        Teams
      </Button>
      <Expandable {...props} isOpen={isOpen} className="pt-2" />
    </div>
  );
}

export const Closed: IStory = { render: (args) => <WithButton {...args} /> };

export const Open: IStory = { args: { isOpen: true }, render: (args) => <WithButton {...args} /> };
