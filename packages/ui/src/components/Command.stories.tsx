import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileText, LayoutDashboard, Plus, Search, Server, Settings, Shield, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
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

function Items() {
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

function Palette({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const [isOpen, setOpen] = useState(defaultOpen);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((isCurrent) => !isCurrent);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Search /> Search <KbdShortcut keys={["⌘", "K"]} className="ml-2" />
      </Button>
      <CommandDialog
        title="Command menu"
        open={isOpen}
        onOpenChange={setOpen}
        footer={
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
        }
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

export const PaletteOpen: IStory = { tags: ["!autodocs"], render: () => <Palette defaultOpen /> };
