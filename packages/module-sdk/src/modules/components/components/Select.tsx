import { Check, ChevronDown, ChevronsUpDown, ChevronUp } from "lucide-react";
import { Select as SelectPrimitive } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { MaskedText } from "../../recording/components/MaskedText.tsx";
import { useNeverRecordMark } from "../../recording/hooks/useNeverRecordMark.ts";
import { MENU_CONTENT_CLASSES } from "../constants/MENU_CONTENT_CLASSES.ts";
import { MENU_ITEM_CLASSES } from "../constants/MENU_ITEM_CLASSES.ts";
import { MENU_LABEL_CLASSES } from "../constants/MENU_LABEL_CLASSES.ts";
import { MENU_SEPARATOR_CLASSES } from "../constants/MENU_SEPARATOR_CLASSES.ts";
import { useFieldControl } from "../hooks/useFieldControl.ts";
import type { ISelectTriggerProps } from "../interfaces/ISelectTriggerProps.ts";
import { SELECT_TRIGGER_CLASSES } from "../constants/SELECT_TRIGGER_CLASSES.ts";
import { cn } from "../services/cn.ts";
import { fieldBoxVariants } from "../services/fieldBoxVariants.ts";

/**
 * Holds the value and open state of a select; renders the Radix `Select.Root`.
 *
 * @param props The props of the Radix `Select.Root`, passed on.
 * @returns The root of the select.
 */
export function Select(props: ComponentProps<typeof SelectPrimitive.Root>): JSX.Element {
  return <SelectPrimitive.Root {...props} />;
}

/**
 * Groups related options, e.g. under a `SelectLabel`; renders the Radix `Select.Group`.
 *
 * @param props The props of the Radix `Select.Group`, passed on.
 * @returns The group.
 */
export function SelectGroup(props: ComponentProps<typeof SelectPrimitive.Group>): JSX.Element {
  return <SelectPrimitive.Group {...props} />;
}

/**
 * Shows the chosen option inside the `SelectTrigger`, or the `placeholder`; renders the Radix `Select.Value`.
 *
 * @param props The props of the Radix `Select.Value`, passed on.
 * @returns The value.
 */
export function SelectValue(props: ComponentProps<typeof SelectPrimitive.Value>): JSX.Element {
  return <SelectPrimitive.Value {...props} />;
}

/**
 * The button of a select, in the box of a text input, with a chevron on the right.
 *
 * @param props See {@link ISelectTriggerProps}; inside a `Field`, id, description and state come from the
 * field.
 * @returns The button.
 */
export function SelectTrigger({
  size,
  className,
  children,
  id,
  disabled,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: ISelectTriggerProps): JSX.Element {
  const {
    labelId: _labelId,
    required: _required,
    ...control
  } = useFieldControl({
    id,
    disabled,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
  });
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={cn(fieldBoxVariants({ size }), SELECT_TRIGGER_CLASSES, className)}
      {...control}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronsUpDown className="shrink-0 text-fg-subtle" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

/**
 * The list of options of a select, as wide as its trigger, with scroll buttons when it is long.
 *
 * @param props The props of the Radix `Select.Content`, passed on; placed below the trigger (`popper`) by
 * default.
 * @returns The list, in a portal.
 */
export function SelectContent({
  className,
  children,
  position = "popper",
  sideOffset = 4,
  ...props
}: ComponentProps<typeof SelectPrimitive.Content>): JSX.Element {
  const neverRecordMark = useNeverRecordMark();
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        {...neverRecordMark}
        data-slot="select-content"
        position={position}
        sideOffset={sideOffset}
        className={cn(
          MENU_CONTENT_CLASSES,
          "max-h-(--radix-select-content-available-height) origin-(--radix-select-content-transform-origin) p-0",
          position === "popper" && "w-full min-w-(--radix-select-trigger-width)",
          className,
        )}
        {...props}
      >
        <SelectPrimitive.ScrollUpButton className="flex h-6 items-center justify-center text-fg-muted">
          <ChevronUp className="size-4" />
        </SelectPrimitive.ScrollUpButton>
        <SelectPrimitive.Viewport className="p-1.5">{children}</SelectPrimitive.Viewport>
        <SelectPrimitive.ScrollDownButton className="flex h-6 items-center justify-center text-fg-muted">
          <ChevronDown className="size-4" />
        </SelectPrimitive.ScrollDownButton>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

/**
 * One option of a select, with a check mark while it is chosen.
 *
 * @param props The props of the Radix `Select.Item`, passed on.
 * @returns The option.
 */
export function SelectItem({
  className,
  children,
  ...props
}: ComponentProps<typeof SelectPrimitive.Item>): JSX.Element {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(MENU_ITEM_CLASSES, "pr-8", className)}
      {...props}
    >
      {/* The trigger shows a copy of the chosen option, and recordings show no choice. */}
      <SelectPrimitive.ItemText>
        <MaskedText>{children}</MaskedText>
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-2 flex items-center">
        <Check className="size-4 text-fg" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

/**
 * A heading inside the list, e.g. above a `SelectGroup`; not an option.
 *
 * @param props The props of the Radix `Select.Label`, passed on.
 * @returns The label.
 */
export function SelectLabel({
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.Label>): JSX.Element {
  return <SelectPrimitive.Label className={cn(MENU_LABEL_CLASSES, className)} {...props} />;
}

/**
 * A line between groups of options.
 *
 * @param props The props of the Radix `Select.Separator`, passed on.
 * @returns The separator.
 */
export function SelectSeparator({
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.Separator>): JSX.Element {
  return <SelectPrimitive.Separator className={cn(MENU_SEPARATOR_CLASSES, className)} {...props} />;
}
