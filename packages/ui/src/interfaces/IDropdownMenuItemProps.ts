import type { DropdownMenu as MenuPrimitive } from "radix-ui";
import { type ComponentProps } from "react";

/** Props of {@link DropdownMenuItem}. */
export interface IDropdownMenuItemProps extends ComponentProps<typeof MenuPrimitive.Item> {
  /** `danger` for an item that deletes or cannot be undone. */
  readonly variant?: "default" | "danger";
  /** Keyboard shortcut shown on the right. Display only; bind the key yourself. */
  readonly shortcut?: string;
}
