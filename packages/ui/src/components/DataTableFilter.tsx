import { ListFilter, X } from "lucide-react";
import type { JSX, ReactNode } from "react";
import { cn } from "../lib/cn.ts";
import { Button } from "./Button.tsx";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./DropdownMenu.tsx";

export interface DataTableFilterOption {
  value: string;
  label: string;
}

/** One property the rows are filtered by, e.g. the status, with the values to pick from. */
export interface DataTableFilterGroup {
  id: string;
  label: string;
  options: readonly DataTableFilterOption[];
  /** The picked values; none picked means this property does not filter. */
  value: readonly string[];
  onValueChange: (value: string[]) => void;
}

export interface DataTableFilterLabels {
  /** Text of the button that opens the menu. */
  trigger: string;
  /** Menu item that removes every filter. */
  clear: string;
  /** Accessible name of the button that removes the filter of one group. */
  remove: (group: string) => string;
}

export interface DataTableFilterProps {
  groups: readonly DataTableFilterGroup[];
  labels?: Partial<DataTableFilterLabels>;
  className?: string;
}

const defaultLabels: DataTableFilterLabels = {
  trigger: "Filter",
  clear: "Clear filters",
  remove: (group) => `Remove the filter ${group}`,
};

/**
 * Filters for a `DataTableToolbar`: a menu with one checkable list per
 * property, and a removable chip for each property that filters. Several
 * values of one property match any of them. Presentational: the product
 * filters the rows.
 */
export function DataTableFilter({
  groups,
  labels: labelsProp,
  className,
}: DataTableFilterProps): JSX.Element {
  const labels = { ...defaultLabels, ...labelsProp };
  const active = groups.filter((group) => group.value.length > 0);
  const count = active.reduce((sum, group) => sum + group.value.length, 0);
  return (
    <div data-slot="data-table-filter" className={cn("flex flex-wrap items-center gap-2", className)}>
      {active.map((group) => (
        <FilterChip
          key={group.id}
          label={group.label}
          values={group.options
            .filter((option) => group.value.includes(option.value))
            .map((option) => option.label)
            .join(", ")}
          removeLabel={labels.remove(group.label)}
          onRemove={() => group.onValueChange([])}
        />
      ))}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary">
            <ListFilter aria-hidden="true" />
            {labels.trigger}
            {/* The chips name the filters; the count only repeats them for the eye. */}
            {count > 0 && (
              <span
                aria-hidden="true"
                className="-mr-1 inline-flex min-w-4 items-center justify-center rounded-xs bg-primary px-1 text-xs leading-4 font-medium text-on-primary tabular-nums"
              >
                {count}
              </span>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-48">
          {groups.map((group, index) => (
            <DropdownMenuGroup key={group.id}>
              {index > 0 && <DropdownMenuSeparator />}
              <DropdownMenuLabel>{group.label}</DropdownMenuLabel>
              {group.options.map((option) => (
                <DropdownMenuCheckboxItem
                  key={option.value}
                  checked={group.value.includes(option.value)}
                  // Stays open, so several values can be picked in a row.
                  onSelect={(event) => event.preventDefault()}
                  onCheckedChange={(checked) =>
                    group.onValueChange(
                      checked
                        ? [...group.value, option.value]
                        : group.value.filter((value) => value !== option.value),
                    )
                  }
                >
                  {option.label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuGroup>
          ))}
          {count > 0 && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => groups.forEach((group) => group.onValueChange([]))}>
                {labels.clear}
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function FilterChip({
  label,
  values,
  removeLabel,
  onRemove,
}: {
  label: ReactNode;
  values: ReactNode;
  removeLabel: string;
  onRemove: () => void;
}) {
  return (
    <span
      data-slot="data-table-filter-chip"
      className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-surface pr-1.5 pl-3 text-base"
    >
      <span className="text-fg-muted">{label}:</span>
      <span className="font-medium text-fg">{values}</span>
      <button
        type="button"
        aria-label={removeLabel}
        onClick={onRemove}
        className="inline-flex size-6 shrink-0 items-center justify-center rounded-xs text-fg-muted hover:bg-hover hover:text-fg focus-ring [&_svg]:size-3.5"
      >
        <X aria-hidden="true" />
      </button>
    </span>
  );
}
