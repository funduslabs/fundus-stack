import { Check, ChevronRight } from "lucide-react";
import { ContextMenu as MenuPrimitive } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { MENU_CONTENT_CLASSES } from "../constants/MENU_CONTENT_CLASSES.ts";
import { MENU_DANGER_ITEM_CLASSES } from "../constants/MENU_DANGER_ITEM_CLASSES.ts";
import { MENU_ITEM_CLASSES } from "../constants/MENU_ITEM_CLASSES.ts";
import { MENU_LABEL_CLASSES } from "../constants/MENU_LABEL_CLASSES.ts";
import { MENU_SEPARATOR_CLASSES } from "../constants/MENU_SEPARATOR_CLASSES.ts";
import { MENU_SHORTCUT_CLASSES } from "../constants/MENU_SHORTCUT_CLASSES.ts";
import type { IContextMenuItemProps } from "../interfaces/IContextMenuItemProps.ts";
import { cn } from "../services/cn.ts";

/**
 * Holds the open state of a context menu; renders the Radix `ContextMenu.Root`.
 *
 * @param props The props of the Radix `ContextMenu.Root`, passed on.
 * @returns The root of the menu.
 */
export function ContextMenu(props: ComponentProps<typeof MenuPrimitive.Root>): JSX.Element {
  return <MenuPrimitive.Root {...props} />;
}

/**
 * The area that opens the menu on a right click or a long press; renders the Radix `ContextMenu.Trigger`.
 *
 * @param props The props of the Radix `ContextMenu.Trigger`, passed on.
 * @returns The trigger.
 */
export function ContextMenuTrigger(props: ComponentProps<typeof MenuPrimitive.Trigger>): JSX.Element {
  return <MenuPrimitive.Trigger {...props} />;
}

/**
 * Groups related items of the menu, e.g. under a `ContextMenuLabel`; renders the Radix `ContextMenu.Group`.
 *
 * @param props The props of the Radix `ContextMenu.Group`, passed on.
 * @returns The group.
 */
export function ContextMenuGroup(props: ComponentProps<typeof MenuPrimitive.Group>): JSX.Element {
  return <MenuPrimitive.Group {...props} />;
}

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
 * Holds the value of a set of `ContextMenuRadioItem`s, of which one is chosen; renders the Radix
 * `ContextMenu.RadioGroup`.
 *
 * @param props The props of the Radix `ContextMenu.RadioGroup`, passed on.
 * @returns The group.
 */
export function ContextMenuRadioGroup(props: ComponentProps<typeof MenuPrimitive.RadioGroup>): JSX.Element {
  return <MenuPrimitive.RadioGroup {...props} />;
}

/**
 * The menu, at the pointer, kept 8 pixels from the edges of the window.
 *
 * @param props The props of the Radix `ContextMenu.Content`, passed on.
 * @returns The menu, in a portal.
 */
export function ContextMenuContent({
  className,
  collisionPadding = 8,
  ...props
}: ComponentProps<typeof MenuPrimitive.Content>): JSX.Element {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Content
        data-slot="context-menu-content"
        collisionPadding={collisionPadding}
        className={cn(
          MENU_CONTENT_CLASSES,
          "max-h-(--radix-context-menu-content-available-height)",
          className,
        )}
        {...props}
      />
    </MenuPrimitive.Portal>
  );
}

/**
 * One action in the menu.
 *
 * @param props See {@link IContextMenuItemProps}.
 * @returns The item, with its shortcut on the right.
 */
export function ContextMenuItem({
  variant = "default",
  shortcut,
  className,
  children,
  ...props
}: IContextMenuItemProps): JSX.Element {
  return (
    <MenuPrimitive.Item
      data-slot="context-menu-item"
      className={cn(MENU_ITEM_CLASSES, variant === "danger" && MENU_DANGER_ITEM_CLASSES, className)}
      {...props}
    >
      {children}
      {shortcut && <span className={MENU_SHORTCUT_CLASSES}>{shortcut}</span>}
    </MenuPrimitive.Item>
  );
}

/**
 * An item that turns an option on or off, with a check mark while it is on.
 *
 * @param props The props of the Radix `ContextMenu.CheckboxItem`, passed on.
 * @returns The item.
 */
export function ContextMenuCheckboxItem({
  className,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.CheckboxItem>): JSX.Element {
  return (
    <MenuPrimitive.CheckboxItem className={cn(MENU_ITEM_CLASSES, "pl-8", className)} {...props}>
      <MenuPrimitive.ItemIndicator className="absolute left-2 flex items-center">
        <Check className="text-fg!" />
      </MenuPrimitive.ItemIndicator>
      {children}
    </MenuPrimitive.CheckboxItem>
  );
}

/**
 * One choice of a `ContextMenuRadioGroup`, with a dot while it is chosen.
 *
 * @param props The props of the Radix `ContextMenu.RadioItem`, passed on.
 * @returns The item.
 */
export function ContextMenuRadioItem({
  className,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.RadioItem>): JSX.Element {
  return (
    <MenuPrimitive.RadioItem className={cn(MENU_ITEM_CLASSES, "pl-8", className)} {...props}>
      <MenuPrimitive.ItemIndicator className="absolute left-2 flex size-4 items-center justify-center">
        <span className="size-1.5 rounded-full bg-fg" />
      </MenuPrimitive.ItemIndicator>
      {children}
    </MenuPrimitive.RadioItem>
  );
}

/**
 * A heading inside the menu, e.g. above a group; not an item.
 *
 * @param props The props of the Radix `ContextMenu.Label`, passed on.
 * @returns The label.
 */
export function ContextMenuLabel({
  className,
  ...props
}: ComponentProps<typeof MenuPrimitive.Label>): JSX.Element {
  return <MenuPrimitive.Label className={cn(MENU_LABEL_CLASSES, className)} {...props} />;
}

/**
 * A line between groups of items.
 *
 * @param props The props of the Radix `ContextMenu.Separator`, passed on.
 * @returns The separator.
 */
export function ContextMenuSeparator({
  className,
  ...props
}: ComponentProps<typeof MenuPrimitive.Separator>): JSX.Element {
  return <MenuPrimitive.Separator className={cn(MENU_SEPARATOR_CLASSES, className)} {...props} />;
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
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.SubContent className={cn(MENU_CONTENT_CLASSES, className)} {...props} />
    </MenuPrimitive.Portal>
  );
}
