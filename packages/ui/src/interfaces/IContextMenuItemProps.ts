import type { ContextMenu as MenuPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

/** Props of {@link ContextMenuItem}. */
export interface IContextMenuItemProps extends ComponentProps<typeof MenuPrimitive.Item> {
  /** `danger` for an item that deletes or cannot be undone. */
  readonly variant?: "default" | "danger";
  /** Keyboard shortcut shown on the right. Display only; bind the key yourself. */
  readonly shortcut?: string;
}
