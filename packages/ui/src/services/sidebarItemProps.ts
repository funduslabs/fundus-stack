import type { ComponentProps } from "react";
import { SIDEBAR_ITEM_CLASSES } from "../constants/SIDEBAR_ITEM_CLASSES.ts";
import { cn } from "./cn.ts";

/**
 * The props of the element of a `SidebarItem`.
 *
 * @param isActive Whether the item is the current page.
 * @param className The caller's classes.
 * @param props The caller's other props of the link.
 * @returns The props, with the item's look and `aria-current`.
 */
export function sidebarItemProps(
  isActive: boolean,
  className: string | undefined,
  props: ComponentProps<"a">,
): ComponentProps<"a"> & { readonly "data-slot": string } {
  return {
    "data-slot": "sidebar-item",
    "aria-current": isActive ? "page" : undefined,
    className: cn(SIDEBAR_ITEM_CLASSES, className),
    ...props,
  };
}
