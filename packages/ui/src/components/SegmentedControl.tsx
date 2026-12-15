import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { cn } from "../services/cn.ts";

export interface SegmentedControlProps extends Omit<
  ComponentProps<typeof RadioGroupPrimitive.Root>,
  "orientation"
> {
  size?: "sm" | "md";
}

/**
 * Pick one of a few options, shown as physical keys in a tray, e.g. a view
 * switch (List / Board). Needs an `aria-label` or `aria-labelledby`.
 */
export function SegmentedControl({ size = "md", className, ...props }: SegmentedControlProps): JSX.Element {
  return (
    <RadioGroupPrimitive.Root
      data-slot="segmented-control"
      data-size={size}
      orientation="horizontal"
      className={cn(
        "group/segmented inline-flex items-center gap-0.5 rounded-lg border border-border bg-surface-sunken p-0.5 shadow-sunken",
        size === "md" ? "h-9" : "h-8",
        className,
      )}
      {...props}
    />
  );
}

export function SegmentedControlItem({
  className,
  ...props
}: ComponentProps<typeof RadioGroupPrimitive.Item>): JSX.Element {
  return (
    <RadioGroupPrimitive.Item
      data-slot="segmented-control-item"
      className={cn(
        "inline-flex h-full flex-1 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-transparent px-3 pb-px font-medium text-fg-muted",
        "transition-[background-color,color,box-shadow] duration-100 hover:text-fg focus-ring disabled:pointer-events-none disabled:opacity-50",
        "data-[state=checked]:border-border data-[state=checked]:bg-control data-[state=checked]:text-fg data-[state=checked]:shadow-raised",
        "text-base group-data-[size=sm]/segmented:px-2.5 group-data-[size=sm]/segmented:text-sm [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}
