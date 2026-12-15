import type { Select as SelectPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

/** Props of {@link SelectTrigger}. */
export interface ISelectTriggerProps extends ComponentProps<typeof SelectPrimitive.Trigger> {
  /** The height of the button. */
  readonly size?: "sm" | "md" | "lg";
}
