import type { ContextMenu as MenuPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

export interface IContextMenuItemProps extends ComponentProps<typeof MenuPrimitive.Item> {
  readonly variant?: "default" | "danger";
  readonly shortcut?: string;
}
