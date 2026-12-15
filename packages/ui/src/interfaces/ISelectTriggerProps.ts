import type { Select as SelectPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

export interface ISelectTriggerProps extends ComponentProps<typeof SelectPrimitive.Trigger> {
  readonly size?: "sm" | "md" | "lg";
}
