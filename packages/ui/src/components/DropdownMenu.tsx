import { Check, ChevronRight } from "lucide-react";
import { DropdownMenu as MenuPrimitive } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { MENU_CONTENT_CLASSES } from "../constants/MENU_CONTENT_CLASSES.ts";
import { MENU_DANGER_ITEM_CLASSES } from "../constants/MENU_DANGER_ITEM_CLASSES.ts";
import { MENU_ITEM_CLASSES } from "../constants/MENU_ITEM_CLASSES.ts";
import { MENU_LABEL_CLASSES } from "../constants/MENU_LABEL_CLASSES.ts";
import { MENU_SEPARATOR_CLASSES } from "../constants/MENU_SEPARATOR_CLASSES.ts";
import { MENU_SHORTCUT_CLASSES } from "../constants/MENU_SHORTCUT_CLASSES.ts";
import type { IDropdownMenuItemProps } from "../interfaces/IDropdownMenuItemProps.ts";
import { useMenuFocusReturn } from "../hooks/useMenuFocusReturn.ts";
import { cn } from "../services/cn.ts";

/**
 * Holds the open state of a menu; renders the Radix `DropdownMenu.Root`.
 *
 * @param props The props of the Radix `DropdownMenu.Root`, passed on.
 * @returns The root of the menu.
 */
export function DropdownMenu(props: ComponentProps<typeof MenuPrimitive.Root>): JSX.Element {
  return <MenuPrimitive.Root {...props} />;
}

/**
 * Opens the menu when clicked or on the arrow keys; renders the Radix `DropdownMenu.Trigger`.
 *
 * @param props The props of the Radix `DropdownMenu.Trigger`, passed on.
 * @returns The trigger.
 */
export function DropdownMenuTrigger(props: ComponentProps<typeof MenuPrimitive.Trigger>): JSX.Element {
  return <MenuPrimitive.Trigger {...props} />;
}

/**
 * Groups related items of the menu, e.g. under a `DropdownMenuLabel`; renders the Radix `DropdownMenu.Group`.
 *
 * @param props The props of the Radix `DropdownMenu.Group`, passed on.
 * @returns The group.
 */
export function DropdownMenuGroup(props: ComponentProps<typeof MenuPrimitive.Group>): JSX.Element {
  return <MenuPrimitive.Group {...props} />;
}

/**
 * Holds the open state of a submenu; renders the Radix `DropdownMenu.Sub`.
 *
 * @param props The props of the Radix `DropdownMenu.Sub`, passed on.
 * @returns The root of the submenu.
 */
export function DropdownMenuSub(props: ComponentProps<typeof MenuPrimitive.Sub>): JSX.Element {
  return <MenuPrimitive.Sub {...props} />;
}

/**
 * Holds the value of a set of `DropdownMenuRadioItem`s, of which one is chosen; renders the Radix
 * `DropdownMenu.RadioGroup`.
 *
 * @param props The props of the Radix `DropdownMenu.RadioGroup`, passed on.
 * @returns The group.
 */
export function DropdownMenuRadioGroup(props: ComponentProps<typeof MenuPrimitive.RadioGroup>): JSX.Element {
  return <MenuPrimitive.RadioGroup {...props} />;
}

/**
 * The menu. Closed with the keyboard, it hands focus back to its trigger;
 * closed with the pointer, it does not, since the browser would then show
 * the trigger's focus ring as if the keyboard had been used.
 *
 * @param props The props of the Radix `DropdownMenu.Content`, passed on; 4 pixels from the trigger by
 * default.
 * @returns The menu, in a portal.
 */
export function DropdownMenuContent({
  className,
  sideOffset = 4,
  collisionPadding = 8,
  onPointerDown,
  onPointerDownOutside,
  onKeyDown,
  onCloseAutoFocus,
  ...props
}: ComponentProps<typeof MenuPrimitive.Content>): JSX.Element {
  const focusHandlers = useMenuFocusReturn({
    onPointerDown,
    onPointerDownOutside,
    onKeyDown,
    onCloseAutoFocus,
  });
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(
          MENU_CONTENT_CLASSES,
          "max-h-(--radix-dropdown-menu-content-available-height) select-none",
          className,
        )}
        {...focusHandlers}
        {...props}
      />
    </MenuPrimitive.Portal>
  );
}

/**
 * One action in the menu.
 *
 * @param props See {@link IDropdownMenuItemProps}.
 * @returns The item, with its shortcut on the right.
 */
export function DropdownMenuItem({
  variant = "default",
  shortcut,
  className,
  children,
  ...props
}: IDropdownMenuItemProps): JSX.Element {
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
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
 * @param props The props of the Radix `DropdownMenu.CheckboxItem`, passed on.
 * @returns The item.
 */
export function DropdownMenuCheckboxItem({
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
 * One choice of a `DropdownMenuRadioGroup`, with a dot while it is chosen.
 *
 * @param props The props of the Radix `DropdownMenu.RadioItem`, passed on.
 * @returns The item.
 */
export function DropdownMenuRadioItem({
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
 * @param props The props of the Radix `DropdownMenu.Label`, passed on.
 * @returns The label.
 */
export function DropdownMenuLabel({
  className,
  ...props
}: ComponentProps<typeof MenuPrimitive.Label>): JSX.Element {
  return <MenuPrimitive.Label className={cn(MENU_LABEL_CLASSES, className)} {...props} />;
}

/**
 * A line between groups of items.
 *
 * @param props The props of the Radix `DropdownMenu.Separator`, passed on.
 * @returns The separator.
 */
export function DropdownMenuSeparator({
  className,
  ...props
}: ComponentProps<typeof MenuPrimitive.Separator>): JSX.Element {
  return <MenuPrimitive.Separator className={cn(MENU_SEPARATOR_CLASSES, className)} {...props} />;
}

/**
 * The item that opens a submenu, with a chevron on the right.
 *
 * @param props The props of the Radix `DropdownMenu.SubTrigger`, passed on.
 * @returns The item.
 */
export function DropdownMenuSubTrigger({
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
 * @param props The props of the Radix `DropdownMenu.SubContent`, passed on.
 * @returns The panel, in a portal.
 */
export function DropdownMenuSubContent({
  className,
  ...props
}: ComponentProps<typeof MenuPrimitive.SubContent>): JSX.Element {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.SubContent className={cn(MENU_CONTENT_CLASSES, className)} {...props} />
    </MenuPrimitive.Portal>
  );
}
