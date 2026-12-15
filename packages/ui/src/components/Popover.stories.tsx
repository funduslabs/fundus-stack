import type { Meta, StoryObj } from "@storybook/react-vite";
import { ListFilter } from "lucide-react";
import type { JSX } from "react";
import { Button } from "./Button.tsx";
import { Checkbox } from "./Checkbox.tsx";
import { Field } from "./Field.tsx";
import { Input } from "./Input.tsx";
import { Popover, PopoverAnchor, PopoverClose, PopoverContent, PopoverTrigger } from "./Popover.tsx";

const meta: Meta<typeof Popover> = {
  title: "Overlays/Popover",
  component: Popover,
};

export default meta;
type IStory = StoryObj<typeof meta>;

interface IFilterPopoverProps {
  /** Whether the popover is open on the first render. */
  readonly isDefaultOpen?: boolean;
}

function FilterPopover({ isDefaultOpen = false }: IFilterPopoverProps): JSX.Element {
  return (
    <Popover defaultOpen={isDefaultOpen}>
      <PopoverTrigger asChild>
        <Button size="sm">
          <ListFilter /> Filter
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-60" aria-label="Filter servers">
        <p className="mb-3 text-sm font-medium text-fg-muted">Status</p>
        <div className="flex flex-col gap-2">
          <Field label="Healthy" orientation="horizontal">
            <Checkbox defaultChecked />
          </Field>
          <Field label="Degraded" orientation="horizontal">
            <Checkbox defaultChecked />
          </Field>
          <Field label="Offline" orientation="horizontal">
            <Checkbox />
          </Field>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <PopoverClose asChild>
            <Button size="sm" variant="ghost">
              Reset
            </Button>
          </PopoverClose>
          <PopoverClose asChild>
            <Button size="sm" variant="primary">
              Apply
            </Button>
          </PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export const Default: IStory = { render: () => <FilterPopover /> };

export const Open: IStory = { tags: ["!autodocs"], render: () => <FilterPopover isDefaultOpen /> };

/** Opens below an anchor other than its trigger: here the whole search row, not the button in it. */
export const WithAnchor: IStory = {
  render: () => (
    <Popover>
      <PopoverAnchor className="flex w-80 items-center gap-2">
        <Input aria-label="Search servers" placeholder="Search servers" />
        <PopoverTrigger asChild>
          <Button size="sm">
            <ListFilter /> Filter
          </Button>
        </PopoverTrigger>
      </PopoverAnchor>
      <PopoverContent align="start" className="w-80" aria-label="Search help">
        <p className="text-sm text-fg-muted">Search by name, owner or endpoint.</p>
      </PopoverContent>
    </Popover>
  ),
};
