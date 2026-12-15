import type { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

/** Props of {@link SegmentedControl}. */
export interface ISegmentedControlProps extends Omit<
  ComponentProps<typeof RadioGroupPrimitive.Root>,
  "orientation"
> {
  /** The height of the control. */
  readonly size?: "sm" | "md";
}
