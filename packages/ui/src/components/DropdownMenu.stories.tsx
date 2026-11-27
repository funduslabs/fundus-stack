import type { Meta, StoryObj } from "@storybook/react-vite";
import { Archive, Copy, Ellipsis, Pencil, Power, Share2, Trash2, UserPlus } from "lucide-react";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./DropdownMenu.tsx";
import { IconButton } from "./IconButton.tsx";
import { Button } from "./Button.tsx";

const meta = {
  title: "Overlays/DropdownMenu",
  component: DropdownMenu,
} satisfies Meta<typeof DropdownMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

function ServerActions({ defaultOpen = false }: { defaultOpen?: boolean }) {
  return (
    <DropdownMenu defaultOpen={defaultOpen} modal={!defaultOpen}>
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

export const Default: Story = { render: () => <ServerActions /> };

export const Open: Story = { tags: ["!autodocs"], render: () => <ServerActions defaultOpen /> };

export const CheckboxesAndRadios: Story = {
  render: function ViewOptions() {
    const [columns, setColumns] = useState({ owner: true, lastSeen: true, region: false });
    const [grouping, setGrouping] = useState("status");
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm">Display</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-52">
          <DropdownMenuLabel>Columns</DropdownMenuLabel>
          <DropdownMenuCheckboxItem
            checked={columns.owner}
            onCheckedChange={(owner) => setColumns({ ...columns, owner })}
          >
            Owner
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={columns.lastSeen}
            onCheckedChange={(lastSeen) => setColumns({ ...columns, lastSeen })}
          >
            Last seen
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={columns.region}
            onCheckedChange={(region) => setColumns({ ...columns, region })}
          >
            Region
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Group by</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={grouping} onValueChange={setGrouping}>
            <DropdownMenuRadioItem value="status">Status</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="owner">Owner</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="none">No grouping</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  },
};
