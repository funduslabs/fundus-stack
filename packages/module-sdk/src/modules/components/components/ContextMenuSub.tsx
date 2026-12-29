import { ChevronRight } from "lucide-react";
import { ContextMenu as MenuPrimitive } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { useNeverRecordMark } from "../../recording/hooks/useNeverRecordMark.ts";
import { MENU_CONTENT_CLASSES } from "../constants/MENU_CONTENT_CLASSES.ts";
import { MENU_ITEM_CLASSES } from "../constants/MENU_ITEM_CLASSES.ts";
import { cn } from "../services/cn.ts";

/**
 * Holds the open state of a submenu; renders the Radix `ContextMenu.Sub`.
 *
 * @param props The props of the Radix `ContextMenu.Sub`, passed on.
 * @returns The root of the submenu.
 */
export function ContextMenuSub(props: ComponentProps<typeof MenuPrimitive.Sub>): JSX.Element {
  return <MenuPrimitive.Sub {...props} />;
}

/**
 * The item that opens a submenu, with a chevron on the right.
 *
 * @param props The props of the Radix `ContextMenu.SubTrigger`, passed on.
 * @returns The item.
 */
export function ContextMenuSubTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.SubTrigger>): JSX.Element {
  return (
    <MenuPrimitive.SubTrigger
      className={cn(MENU_ITEM_CLASSES, "data-[state=open]:bg-hover", className)}
      {...props}
    >
      {children}
      <ChevronRight className="ml-auto" />
    </MenuPrimitive.SubTrigger>
  );
}

/**
 * The panel of a submenu, beside its trigger.
 *
 * @param props The props of the Radix `ContextMenu.SubContent`, passed on.
 * @returns The panel, in a portal.
 */
export function ContextMenuSubContent({
  className,
  ...props
}: ComponentProps<typeof MenuPrimitive.SubContent>): JSX.Element {
  const neverRecordMark = useNeverRecordMark();
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.SubContent
        {...neverRecordMark}
        className={cn(MENU_CONTENT_CLASSES, className)}
        {...props}
      />
    </MenuPrimitive.Portal>
  );
}
