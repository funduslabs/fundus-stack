import type { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { type ComponentProps, type ReactNode } from "react";

export interface IRadioGroupItemProps extends Omit<
  ComponentProps<typeof RadioGroupPrimitive.Item>,
  "children"
> {
  readonly label: ReactNode;
  readonly description?: ReactNode;
}
