import type { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

export interface ISegmentedControlProps extends Omit<
  ComponentProps<typeof RadioGroupPrimitive.Root>,
  "orientation"
> {
  readonly size?: "sm" | "md";
}
