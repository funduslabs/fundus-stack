import { Check, ChevronsUpDown } from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { type JSX, useState } from "react";
import { useNeverRecordMark } from "../../recording/hooks/useNeverRecordMark.ts";
import { COMBOBOX_TRIGGER_CLASSES } from "../constants/COMBOBOX_TRIGGER_CLASSES.ts";
import { MENU_CONTENT_CLASSES } from "../constants/MENU_CONTENT_CLASSES.ts";
import { useFieldControl } from "../hooks/useFieldControl.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IComboboxItemProps } from "../interfaces/IComboboxItemProps.ts";
import type { IComboboxListProps } from "../interfaces/IComboboxListProps.ts";
import type { IComboboxTriggerProps } from "../interfaces/IComboboxTriggerProps.ts";
import type { IComboboxProps } from "../interfaces/IComboboxProps.ts";
import { cn } from "../services/cn.ts";
import { fieldBoxVariants } from "../services/fieldBoxVariants.ts";
import { keepScrollEvent } from "../services/keepScrollEvent.ts";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "./Command.tsx";

/** One option in the list of a `Combobox`. */
function ComboboxItem({ option, isSelected, onSelect }: IComboboxItemProps): JSX.Element {
  function handleSelect(): void {
    onSelect(option.value);
  }
  return (
    <CommandItem
      value={option.value}
      keywords={[option.label, ...(option.keywords ?? [])]}
      disabled={option.disabled ?? false}
      onSelect={handleSelect}
      className="h-auto min-h-9 py-2"
    >
      {option.icon}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate">{option.label}</span>
        {option.description && <span className="truncate text-sm text-fg-muted">{option.description}</span>}
      </span>
      <Check aria-hidden="true" className={cn("text-fg!", isSelected ? "opacity-100" : "opacity-0")} />
    </CommandItem>
  );
}

/** The searchable list of a `Combobox`. */
function ComboboxList({
  options,
  value,
  searchPlaceholder,
  emptyText,
  onSelect,
}: IComboboxListProps): JSX.Element {
  const t = useUiTranslation();
  return (
    <Command>
      <CommandInput placeholder={searchPlaceholder ?? t("combobox.search")} />
      <CommandList className="max-h-64">
        <CommandEmpty>{emptyText ?? t.fixed("combobox.empty")}</CommandEmpty>
        <CommandGroup>
          {options.map((option) => (
            <ComboboxItem
              key={option.value}
              option={option}
              isSelected={option.value === value}
              onSelect={onSelect}
            />
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

/** The button of a `Combobox`, showing the selected option. */
function ComboboxTrigger(props: IComboboxTriggerProps): JSX.Element {
  const { options, value, placeholder, size, isOpen, "aria-label": ariaLabel, className } = props;
  const t = useUiTranslation();
  const {
    labelId,
    required: _required,
    ...control
  } = useFieldControl({
    id: props.id,
    disabled: props.disabled,
    "aria-describedby": props["aria-describedby"],
  });
  const selected = options.find((option) => option.value === value);
  return (
    <PopoverPrimitive.Trigger
      ref={props.ref}
      type="button"
      // Select-only combobox (ARIA APG pattern); Radix sets aria-controls at runtime.
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role, jsx-a11y/role-has-required-aria-props
      role="combobox"
      aria-expanded={isOpen}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabel ? undefined : labelId}
      data-slot="combobox-trigger"
      className={cn(fieldBoxVariants({ size }), COMBOBOX_TRIGGER_CLASSES, className)}
      {...control}
    >
      <span className={cn("flex min-w-0 items-center gap-2 truncate", !selected && "text-fg-muted")}>
        {selected?.icon}
        {selected?.label ?? placeholder ?? t.fixed("combobox.placeholder")}
      </span>
      <ChevronsUpDown className="shrink-0 text-fg-subtle" aria-hidden="true" />
    </PopoverPrimitive.Trigger>
  );
}

/**
 * A select with search, for long lists (users, groups, resources).
 *
 * @param props See {@link IComboboxProps}.
 * @returns The button and, while open, the searchable list in a popover.
 */
export function Combobox(props: IComboboxProps): JSX.Element {
  const neverRecordMark = useNeverRecordMark();
  const { value, onValueChange, placeholder, isClearable = false, "aria-label": ariaLabel } = props;
  const t = useUiTranslation();
  const [isOpen, setIsOpen] = useState(false);
  function handleOpenChange(isNowOpen: boolean): void {
    setIsOpen(isNowOpen);
  }
  function handleSelect(chosen: string): void {
    onValueChange(isClearable && chosen === value ? null : chosen);
    setIsOpen(false);
  }
  return (
    <PopoverPrimitive.Root open={isOpen} onOpenChange={handleOpenChange}>
      <ComboboxTrigger {...props} isOpen={isOpen} />
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          {...neverRecordMark}
          aria-label={ariaLabel ?? placeholder ?? t("combobox.placeholder")}
          align="start"
          sideOffset={4}
          collisionPadding={8}
          onWheel={keepScrollEvent}
          onTouchMove={keepScrollEvent}
          className={cn(
            MENU_CONTENT_CLASSES,
            "w-(--radix-popover-trigger-width) min-w-56 origin-(--radix-popover-content-transform-origin) p-0",
          )}
        >
          <ComboboxList {...props} onSelect={handleSelect} />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
