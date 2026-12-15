import type { Switch as SwitchPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

/** Props of {@link Switch}. */
export interface ISwitchProps extends ComponentProps<typeof SwitchPrimitive.Root> {
  /** The size of the switch. */
  readonly size?: "sm" | "md";
}
