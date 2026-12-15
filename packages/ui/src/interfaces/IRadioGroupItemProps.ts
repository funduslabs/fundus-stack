import type { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { type ComponentProps, type ReactNode } from "react";

/** Props of {@link RadioGroupItem}. */
export interface IRadioGroupItemProps extends Omit<
  ComponentProps<typeof RadioGroupPrimitive.Item>,
  "children"
> {
  /** The text next to the radio button. */
  readonly label: ReactNode;
  /** Help text below the label. */
  readonly description?: ReactNode;
}
