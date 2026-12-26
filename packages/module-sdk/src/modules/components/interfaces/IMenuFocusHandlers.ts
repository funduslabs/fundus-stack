import type { ComponentProps } from "react";
import type { DropdownMenu as MenuPrimitive } from "radix-ui";

/** The event props of a menu's content that decide where the focus goes when it closes. */
export type IMenuFocusHandlers = Pick<
  ComponentProps<typeof MenuPrimitive.Content>,
  "onPointerDown" | "onPointerDownOutside" | "onKeyDown" | "onCloseAutoFocus"
>;
