import type { Meta, StoryObj } from "@storybook/react-vite";
import { ListFilter } from "lucide-react";
import { Button } from "./Button.tsx";
import { Checkbox } from "./Checkbox.tsx";
import { Field } from "./Field.tsx";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "./Popover.tsx";

const meta = {
  title: "Overlays/Popover",
  component: Popover,
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

function FilterPopover({ defaultOpen = false }: { defaultOpen?: boolean }) {
  return (
    <Popover defaultOpen={defaultOpen}>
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

export const Default: Story = { render: () => <FilterPopover /> };

export const Open: Story = { tags: ["!autodocs"], render: () => <FilterPopover defaultOpen /> };
