import type { DropdownMenu as MenuPrimitive } from "radix-ui";
import { type ComponentProps } from "react";

export interface IDropdownMenuItemProps extends ComponentProps<typeof MenuPrimitive.Item> {
  readonly variant?: "default" | "danger";
  /** Keyboard shortcut shown on the right. Display only; bind the key yourself. */
  readonly shortcut?: string;
}
