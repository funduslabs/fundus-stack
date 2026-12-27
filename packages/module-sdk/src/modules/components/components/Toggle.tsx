import { ToggleGroup as ToggleGroupPrimitive, Toggle as TogglePrimitive } from "radix-ui";
import type { JSX } from "react";
import type { IToggleGroupItemProps } from "../interfaces/IToggleGroupItemProps.ts";
import type { IToggleGroupProps } from "../interfaces/IToggleGroupProps.ts";
import type { IToggleProps } from "../interfaces/IToggleProps.ts";
import { cn } from "../services/cn.ts";
import { toggleVariants } from "../services/toggleVariants.ts";

/**
 * A button that stays pressed, e.g. "Show archived". Icon-only toggles need an `aria-label`.
 *
 * @param props See {@link IToggleProps}.
 * @returns The button.
 */
export function Toggle({ size, className, ...props }: IToggleProps): JSX.Element {
  return (
    <TogglePrimitive.Root data-slot="toggle" className={cn(toggleVariants({ size }), className)} {...props} />
  );
}

/**
 * Related toggles; `type="single"` or `type="multiple"`.
 *
 * @param props See {@link IToggleGroupProps}.
 * @returns The group.
 */
export function ToggleGroup({ className, ...props }: IToggleGroupProps): JSX.Element {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      className={cn("inline-flex items-center gap-0.5", className)}
      {...props}
    />
  );
}

/**
 * One toggle of a `ToggleGroup`.
 *
 * @param props See {@link IToggleGroupItemProps}.
 * @returns The button.
 */
export function ToggleGroupItem({ size, className, ...props }: IToggleGroupItemProps): JSX.Element {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(toggleVariants({ size }), className)}
      {...props}
    />
  );
}
