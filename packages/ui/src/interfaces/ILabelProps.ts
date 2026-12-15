import type { Label as LabelPrimitive } from "radix-ui";
import { type ComponentProps } from "react";

/** Props of {@link Label}. */
export interface ILabelProps extends ComponentProps<typeof LabelPrimitive.Root> {
  /** Adds a visual required marker. Mark the control itself as `required` too. */
  readonly required?: boolean;
}
