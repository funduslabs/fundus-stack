import type { Meta, StoryObj } from "@storybook/react-vite";
import { type JSX, useState } from "react";
import { Button } from "./Button.tsx";
import { DescriptionList } from "./DescriptionList.tsx";
import { Drawer } from "./Drawer.tsx";

const meta: Meta<typeof Drawer> = {
  title: "Overlays/Drawer",
  component: Drawer,
};

export default meta;
type IStory = StoryObj<typeof meta>;

const PEOPLE = ["Ada Lovelace", "Grace Hopper", "Alan Turing"] as const;

/** A list whose entries open in the drawer. */
function People(): JSX.Element {
  const [person, setPerson] = useState<string>(PEOPLE[0]);
  const [isOpen, setIsOpen] = useState(false);
  function handleSelect(name: string): void {
    setPerson(name);
    setIsOpen(true);
  }
  return (
    <div className="flex flex-col items-start gap-2">
      {PEOPLE.map((name) => (
        <Button key={name} aria-pressed={isOpen && name === person} onClick={() => handleSelect(name)}>
          {name}
        </Button>
      ))}
      <Drawer
        open={isOpen}
        onOpenChange={setIsOpen}
        title={person}
        description="Member of Engineering"
        footer={<Button onClick={() => setIsOpen(false)}>Done</Button>}
      >
        <DescriptionList items={[{ term: "Name", details: person }]} />
      </Drawer>
    </div>
  );
}

export const BesideAList: IStory = { render: () => <People /> };
