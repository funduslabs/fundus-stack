import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileText, LayoutDashboard, Plus, Search, Server, Settings, Shield, UserPlus } from "lucide-react";
import { type JSX, useEffect, useState } from "react";
import { Button } from "./Button.tsx";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "./Command.tsx";
import { Kbd, KbdShortcut } from "./Kbd.tsx";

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

function PaletteFooter(): JSX.Element {
  return (
    <>
      <span className="flex items-center gap-1">
        <Kbd>↑</Kbd>
        <Kbd>↓</Kbd> to navigate
      </span>
      <span className="flex items-center gap-1">
        <Kbd>↵</Kbd> to select
      </span>
      <span className="ml-auto flex items-center gap-1">
        <Kbd>Esc</Kbd> to close
      </span>
    </>
  );
}

interface IPaletteProps {
  /** Whether the palette is open on the first render. */
  readonly isDefaultOpen?: boolean;
}

function Palette({ isDefaultOpen = false }: IPaletteProps): JSX.Element {
  const [isOpen, setOpen] = useState(isDefaultOpen);
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((isCurrent) => !isCurrent);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  function handleClick(): void {
    setOpen(true);
  }

  function handleOpenChange(isNextOpen: boolean): void {
    setOpen(isNextOpen);
  }

  return (
    <>
      <Button onClick={handleClick}>
        <Search /> Search <KbdShortcut keys={["⌘", "K"]} className="ml-2" />
      </Button>
      <CommandDialog
        title="Command menu"
        open={isOpen}
        onOpenChange={handleOpenChange}
        footer={<PaletteFooter />}
      >
        <CommandInput placeholder="Type a command or search…" />
        <CommandList>
          <Items />
        </CommandList>
      </CommandDialog>
    </>
  );
}

export const CommandPalette: IStory = { name: "Command palette (⌘K)", render: () => <Palette /> };

export const PaletteOpen: IStory = { tags: ["!autodocs"], render: () => <Palette isDefaultOpen /> };
