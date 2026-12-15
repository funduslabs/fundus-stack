import { Check, ChevronDown, ChevronsUpDown, ChevronUp } from "lucide-react";
import { Select as SelectPrimitive } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { cn } from "../services/cn.ts";
import { useFieldControl } from "./Field.tsx";
import { fieldBoxVariants } from "./Input.tsx";
import { MENU_CONTENT_CLASSES } from "../constants/MENU_CONTENT_CLASSES.ts";
import { MENU_ITEM_CLASSES } from "../constants/MENU_ITEM_CLASSES.ts";
import { MENU_LABEL_CLASSES } from "../constants/MENU_LABEL_CLASSES.ts";
import { MENU_SEPARATOR_CLASSES } from "../constants/MENU_SEPARATOR_CLASSES.ts";

export const Select: typeof SelectPrimitive.Root = SelectPrimitive.Root;
export const SelectGroup: typeof SelectPrimitive.Group = SelectPrimitive.Group;
export const SelectValue: typeof SelectPrimitive.Value = SelectPrimitive.Value;

export interface SelectTriggerProps extends ComponentProps<typeof SelectPrimitive.Trigger> {
  size?: "sm" | "md" | "lg";
}

export function SelectTrigger({
  size,
  className,
  children,
  id,
  disabled,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: SelectTriggerProps): JSX.Element {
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
      className={cn(
        fieldBoxVariants({ size }),
        "justify-between text-start focus-visible:border-accent focus-visible:inset-ring-1 focus-visible:inset-ring-accent focus-visible:outline-hidden",
        "aria-invalid:border-danger data-placeholder:text-fg-muted",
        "disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-sunken disabled:bg-none disabled:text-fg-muted disabled:hover:border-border",
        "bg-control shadow-raised [&>span]:truncate",
        className,
      )}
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

export function SelectContent({
  className,
  children,
  position = "popper",
  sideOffset = 4,
  ...props
}: ComponentProps<typeof SelectPrimitive.Content>): JSX.Element {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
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
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-2 flex items-center">
        <Check className="size-4 text-fg" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

export function SelectLabel({
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.Label>): JSX.Element {
  return <SelectPrimitive.Label className={cn(MENU_LABEL_CLASSES, className)} {...props} />;
}

export function SelectSeparator({
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.Separator>): JSX.Element {
  return <SelectPrimitive.Separator className={cn(MENU_SEPARATOR_CLASSES, className)} {...props} />;
}
