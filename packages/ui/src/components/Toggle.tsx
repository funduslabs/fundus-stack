import { cva, type VariantProps } from "class-variance-authority";
import { Toggle as TogglePrimitive, ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { cn } from "../services/cn.ts";
import type { ClassProp } from "class-variance-authority/types";

const toggleVariants: (
  props?: {
    size?: "sm" | "md" | null | undefined;
  } & ClassProp,
) => string = cva(
  [
    "inline-flex shrink-0 select-none items-center justify-center gap-1.5 rounded-md border border-transparent font-medium text-fg-muted",
    "transition-[background-color,color,box-shadow,translate] duration-100 hover:bg-hover hover:text-fg focus-ring",
    "disabled:pointer-events-none disabled:opacity-50",
    "data-[state=on]:border-border data-[state=on]:bg-active data-[state=on]:text-fg data-[state=on]:shadow-pressed",
    "[&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      size: {
        sm: "h-8 min-w-8 px-2 text-sm",
        md: "h-9 min-w-9 px-2.5 text-base",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export type ToggleProps = ComponentProps<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>;

/** A button that stays pressed, e.g. "Show archived". Icon-only toggles need an `aria-label`. */
export function Toggle({ size, className, ...props }: ToggleProps): JSX.Element {
  return (
    <TogglePrimitive.Root data-slot="toggle" className={cn(toggleVariants({ size }), className)} {...props} />
  );
}

export type ToggleGroupProps = ComponentProps<typeof ToggleGroupPrimitive.Root>;

/** Related toggles; `type="single"` or `type="multiple"`. */
export function ToggleGroup({ className, ...props }: ToggleGroupProps): JSX.Element {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      className={cn("inline-flex items-center gap-0.5", className)}
      {...props}
    />
  );
}

export type ToggleGroupItemProps = ComponentProps<typeof ToggleGroupPrimitive.Item> &
  VariantProps<typeof toggleVariants>;

export function ToggleGroupItem({ size, className, ...props }: ToggleGroupItemProps): JSX.Element {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(toggleVariants({ size }), className)}
      {...props}
    />
  );
}
