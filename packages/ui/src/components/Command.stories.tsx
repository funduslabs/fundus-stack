import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileText, LayoutDashboard, Plus, Server, Settings, Shield, UserPlus } from "lucide-react";
import type { JSX } from "react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "./Command.tsx";

const meta: Meta<typeof Command> = {
  title: "Overlays/Command",
  component: Command,
};

export default meta;
type IStory = StoryObj<typeof meta>;

function Items(): JSX.Element {
  return (
    <>
      <CommandEmpty>No results.</CommandEmpty>
      <CommandGroup heading="Create">
        <CommandItem>
          <Plus /> New policy <CommandShortcut>C P</CommandShortcut>
        </CommandItem>
        <CommandItem>
          <Server /> Connect server <CommandShortcut>C S</CommandShortcut>
        </CommandItem>
        <CommandItem>
          <UserPlus /> Invite member
        </CommandItem>
      </CommandGroup>
      <CommandSeparator />
      <CommandGroup heading="Go to">
        <CommandItem>
          <LayoutDashboard /> Overview <CommandShortcut>G O</CommandShortcut>
        </CommandItem>
        <CommandItem>
          <Shield /> Policies <CommandShortcut>G P</CommandShortcut>
        </CommandItem>
        <CommandItem>
          <FileText /> Audit log <CommandShortcut>G A</CommandShortcut>
        </CommandItem>
        <CommandItem>
          <Settings /> Settings <CommandShortcut>G ,</CommandShortcut>
        </CommandItem>
      </CommandGroup>
    </>
  );
}

export const Inline: IStory = {
  render: () => (
    <Command label="Commands" className="w-[28rem] rounded-xl border border-border shadow-popover">
      <CommandInput placeholder="Type a command or search…" />
      <CommandList>
        <Items />
      </CommandList>
    </Command>
  ),
};
