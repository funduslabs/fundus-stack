import { Check, ChevronsUpDown } from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { type JSX, useState } from "react";
import { MENU_CONTENT_CLASSES } from "../constants/MENU_CONTENT_CLASSES.ts";
import { useFieldControl } from "../hooks/useFieldControl.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IComboboxProps } from "../interfaces/IComboboxProps.ts";
import { cn } from "../services/cn.ts";
import { fieldBoxVariants } from "../services/fieldBoxVariants.ts";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "./Command.tsx";

/** A select with search, for long lists (users, groups, resources). */
export function Combobox({
  options,
  value,
  onValueChange,
  placeholder,
  searchPlaceholder,
  emptyText,
  isClearable = false,
  disabled,
  size,
  id,
  "aria-label": ariaLabel,
  className,
}: IComboboxProps): JSX.Element {
  const t = useUiTranslation();
  const [isOpen, setOpen] = useState(false);
  const { labelId, required: _required, ...control } = useFieldControl({ id, disabled });
  const selected = options.find((option) => option.value === value);

  return (
    <PopoverPrimitive.Root open={isOpen} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger
        type="button"
        // Select-only combobox (ARIA APG pattern); Radix sets aria-controls at runtime.
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role, jsx-a11y/role-has-required-aria-props
        role="combobox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabel ? undefined : labelId}
        data-slot="combobox-trigger"
        className={cn(
          fieldBoxVariants({ size }),
          "justify-between bg-control text-start shadow-raised focus-visible:border-accent focus-visible:inset-ring-1 focus-visible:inset-ring-accent focus-visible:outline-hidden",
          "aria-invalid:border-danger",
          "disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-sunken disabled:bg-none disabled:text-fg-muted disabled:hover:border-border",
          className,
        )}
        {...control}
      >
        <span className={cn("flex min-w-0 items-center gap-2 truncate", !selected && "text-fg-muted")}>
          {selected?.icon}
          {selected?.label ?? placeholder ?? t("combobox.placeholder")}
        </span>
        <ChevronsUpDown className="shrink-0 text-fg-subtle" aria-hidden="true" />
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={4}
          collisionPadding={8}
          className={cn(
            MENU_CONTENT_CLASSES,
            "w-(--radix-popover-trigger-width) min-w-56 origin-(--radix-popover-content-transform-origin) p-0",
          )}
        >
          <Command>
            <CommandInput placeholder={searchPlaceholder ?? t("combobox.search")} />
            <CommandList className="max-h-64">
              <CommandEmpty>{emptyText ?? t("combobox.empty")}</CommandEmpty>
              <CommandGroup>
                {options.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    keywords={[option.label, ...(option.keywords ?? [])]}
                    disabled={option.disabled ?? false}
                    onSelect={() => {
                      onValueChange(isClearable && option.value === value ? null : option.value);
                      setOpen(false);
                    }}
                    className="h-auto min-h-9 py-2"
                  >
                    {option.icon}
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate">{option.label}</span>
                      {option.description && (
                        <span className="truncate text-sm text-fg-muted">{option.description}</span>
                      )}
                    </span>
                    <Check
                      aria-hidden="true"
                      className={cn("text-fg!", option.value === value ? "opacity-100" : "opacity-0")}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
