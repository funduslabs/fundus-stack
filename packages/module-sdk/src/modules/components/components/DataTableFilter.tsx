import { ListFilter, X } from "lucide-react";
import type { JSX } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IDataTableFilterGroupProps } from "../interfaces/IDataTableFilterGroupProps.ts";
import type { IDataTableFilterMenuProps } from "../interfaces/IDataTableFilterMenuProps.ts";
import type { IDataTableFilterOptionProps } from "../interfaces/IDataTableFilterOptionProps.ts";
import type { IDataTableFilterProps } from "../interfaces/IDataTableFilterProps.ts";
import { cn } from "../services/cn.ts";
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

/** The removable chip of a property that filters. */
function DataTableFilterChip({ group }: IDataTableFilterGroupProps): JSX.Element {
  const t = useUiTranslation();
  const values = group.options
    .filter((option) => group.value.includes(option.value))
    .map((option) => option.label);
  function handleClick(): void {
    group.onValueChange([]);
  }
  return (
    <span
      data-slot="data-table-filter-chip"
      className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-surface pr-1.5 pl-3 text-base"
    >
      <span className="text-fg-muted">{t("dataTableFilter.group", { group: group.label })}</span>
      <span className="font-medium text-fg">{values.join(", ")}</span>
      <button
        type="button"
        aria-label={t("dataTableFilter.remove", { group: group.label })}
        onClick={handleClick}
        className="inline-flex size-6 shrink-0 items-center justify-center rounded-xs text-fg-muted hover:bg-hover hover:text-fg focus-ring [&_svg]:size-3.5"
      >
        <X aria-hidden="true" />
      </button>
    </span>
  );
}

/** One checkable value in the menu. It stays open, so several values can be picked in a row. */
function DataTableFilterOption({ group, option }: IDataTableFilterOptionProps): JSX.Element {
  function handleSelect(event: Event): void {
    event.preventDefault();
  }
  function handleCheckedChange(isChecked: boolean): void {
    group.onValueChange(
      isChecked ? [...group.value, option.value] : group.value.filter((value) => value !== option.value),
    );
  }
  return (
    <DropdownMenuCheckboxItem
      checked={group.value.includes(option.value)}
      onSelect={handleSelect}
      onCheckedChange={handleCheckedChange}
    >
      {option.label}
    </DropdownMenuCheckboxItem>
  );
}

/** The menu: one checkable list per property, and a way to clear every filter. */
function DataTableFilterMenu({ groups, count }: IDataTableFilterMenuProps): JSX.Element {
  const t = useUiTranslation();
  function handleClearSelect(): void {
    for (const group of groups) group.onValueChange([]);
  }
  return (
    <DropdownMenuContent align="end" className="min-w-48">
      {groups.map((group, index) => (
        <DropdownMenuGroup key={group.id}>
          {index > 0 && <DropdownMenuSeparator />}
          <DropdownMenuLabel>{group.label}</DropdownMenuLabel>
          {group.options.map((option) => (
            <DataTableFilterOption key={option.value} group={group} option={option} />
          ))}
        </DropdownMenuGroup>
      ))}
      {count > 0 && (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={handleClearSelect}>{t.fixed("dataTableFilter.clear")}</DropdownMenuItem>
        </>
      )}
    </DropdownMenuContent>
  );
}

/**
 * Filters for a `DataTableToolbar`: a menu with one checkable list per
 * property, and a removable chip for each property that filters. Several
 * values of one property match any of them. Presentational: the product
 * filters the rows.
 *
 * @param props See {@link IDataTableFilterProps}.
 * @returns The chips of the active filters and the menu.
 */
export function DataTableFilter({ groups, className }: IDataTableFilterProps): JSX.Element {
  const t = useUiTranslation();
  const active = groups.filter((group) => group.value.length > 0);
  const count = active.reduce((sum, group) => sum + group.value.length, 0);
  return (
    <div data-slot="data-table-filter" className={cn("flex flex-wrap items-center gap-2", className)}>
      {active.map((group) => (
        <DataTableFilterChip key={group.id} group={group} />
      ))}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary">
            <ListFilter aria-hidden="true" />
            {t.fixed("dataTableFilter.trigger")}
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
        <DataTableFilterMenu groups={groups} count={count} />
      </DropdownMenu>
    </div>
  );
}
