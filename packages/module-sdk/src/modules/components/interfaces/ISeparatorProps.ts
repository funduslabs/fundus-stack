import type { Separator as SeparatorPrimitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";

/** Props of {@link Separator}. */
export interface ISeparatorProps extends ComponentProps<typeof SeparatorPrimitive.Root> {
  /** Optional text in the middle of a horizontal separator, e.g. "or". */
  readonly label?: ReactNode;
}
