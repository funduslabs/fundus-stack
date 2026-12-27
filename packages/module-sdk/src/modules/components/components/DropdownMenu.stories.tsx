import type { Meta, StoryObj } from "@storybook/react-vite";
import { Archive, Copy, Ellipsis, Pencil, Power, Share2, Trash2, UserPlus } from "lucide-react";
import { type JSX, useState } from "react";
import { Button } from "./Button.tsx";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./DropdownMenu.tsx";
import { DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger } from "./DropdownMenuSub.tsx";
import { IconButton } from "./IconButton.tsx";

const meta: Meta<typeof DropdownMenu> = {
  title: "Overlays/DropdownMenu",
  component: DropdownMenu,
};

export default meta;
type IStory = StoryObj<typeof meta>;

function ShareSubmenu(): JSX.Element {
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <Share2 /> Share
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        <DropdownMenuItem>
          <UserPlus /> Invite people
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Copy /> Copy link
        </DropdownMenuItem>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

interface IServerActionsProps {
  /** Whether the menu is open on the first render. */
  readonly isDefaultOpen?: boolean;
}

function ServerActions({ isDefaultOpen = false }: IServerActionsProps): JSX.Element {
  return (
    <DropdownMenu defaultOpen={isDefaultOpen} modal={!isDefaultOpen}>
      <DropdownMenuTrigger asChild>
        <IconButton label="Server actions" icon={<Ellipsis />} variant="secondary" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem shortcut="E">
          <Pencil /> Edit
        </DropdownMenuItem>
        <DropdownMenuItem shortcut="⌘D">
          <Copy /> Duplicate
        </DropdownMenuItem>
        <ShareSubmenu />
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <Power /> Disable
        </DropdownMenuItem>
        <DropdownMenuItem disabled>
          <Archive /> Archive
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="danger" shortcut="⌘⌫">
          <Trash2 /> Delete server
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const Default: IStory = { render: () => <ServerActions /> };

export const Open: IStory = { tags: ["!autodocs"], render: () => <ServerActions isDefaultOpen /> };

/** An item that is a link, with `asChild`. */
export const LinkItem: IStory = {
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm">Help</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-52">
        <DropdownMenuItem asChild shortcut="?">
          <a href="https://docs.example.com/" target="_blank" rel="noopener noreferrer">
            <Share2 /> Documentation
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

function GroupBy(): JSX.Element {
  const [grouping, setGrouping] = useState("status");

  function handleGroupingChange(value: string): void {
    setGrouping(value);
  }

  return (
    <>
      <DropdownMenuLabel>Group by</DropdownMenuLabel>
      <DropdownMenuRadioGroup value={grouping} onValueChange={handleGroupingChange}>
        <DropdownMenuRadioItem value="status">Status</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="owner">Owner</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="none">No grouping</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </>
  );
}

function ColumnOptions(): JSX.Element {
  const [columns, setColumns] = useState({
    isOwnerShown: true,
    isLastSeenShown: true,
    isRegionShown: false,
  });
  function handleOwnerChange(isChecked: boolean): void {
    setColumns({ ...columns, isOwnerShown: isChecked });
  }
  function handleLastSeenChange(isChecked: boolean): void {
    setColumns({ ...columns, isLastSeenShown: isChecked });
  }
  function handleRegionChange(isChecked: boolean): void {
    setColumns({ ...columns, isRegionShown: isChecked });
  }
  return (
    <DropdownMenuGroup>
      <DropdownMenuLabel>Columns</DropdownMenuLabel>
      <DropdownMenuCheckboxItem checked={columns.isOwnerShown} onCheckedChange={handleOwnerChange}>
        Owner
      </DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem checked={columns.isLastSeenShown} onCheckedChange={handleLastSeenChange}>
        Last seen
      </DropdownMenuCheckboxItem>
      <DropdownMenuCheckboxItem checked={columns.isRegionShown} onCheckedChange={handleRegionChange}>
        Region
      </DropdownMenuCheckboxItem>
    </DropdownMenuGroup>
  );
}

export const CheckboxesAndRadios: IStory = {
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm">Display</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-52">
        <ColumnOptions />
        <DropdownMenuSeparator />
        <GroupBy />
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};
