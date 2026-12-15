import { Check, ChevronRight } from "lucide-react";
import { DropdownMenu as MenuPrimitive } from "radix-ui";
import { type ComponentProps, type JSX, useRef } from "react";
import { cn } from "../services/cn.ts";
import { MENU_CONTENT_CLASSES } from "../constants/MENU_CONTENT_CLASSES.ts";
import { MENU_DANGER_ITEM_CLASSES } from "../constants/MENU_DANGER_ITEM_CLASSES.ts";
import { MENU_ITEM_CLASSES } from "../constants/MENU_ITEM_CLASSES.ts";
import { MENU_LABEL_CLASSES } from "../constants/MENU_LABEL_CLASSES.ts";
import { MENU_SEPARATOR_CLASSES } from "../constants/MENU_SEPARATOR_CLASSES.ts";
import { MENU_SHORTCUT_CLASSES } from "../constants/MENU_SHORTCUT_CLASSES.ts";

export const DropdownMenu: typeof MenuPrimitive.Root = MenuPrimitive.Root;
export const DropdownMenuTrigger: typeof MenuPrimitive.Trigger = MenuPrimitive.Trigger;
export const DropdownMenuGroup: typeof MenuPrimitive.Group = MenuPrimitive.Group;
export const DropdownMenuSub: typeof MenuPrimitive.Sub = MenuPrimitive.Sub;
export const DropdownMenuRadioGroup: typeof MenuPrimitive.RadioGroup = MenuPrimitive.RadioGroup;

/**
 * The menu. Closed with the keyboard, it hands focus back to its trigger;
 * closed with the pointer, it does not, since the browser would then show
 * the trigger's focus ring as if the keyboard had been used.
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
  const closedByPointer = useRef(false);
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
        onPointerDown={(event) => {
          closedByPointer.current = true;
          onPointerDown?.(event);
        }}
        onPointerDownOutside={(event) => {
          closedByPointer.current = true;
          onPointerDownOutside?.(event);
        }}
        onKeyDown={(event) => {
          closedByPointer.current = false;
          onKeyDown?.(event);
        }}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event);
          if (closedByPointer.current) event.preventDefault();
          closedByPointer.current = false;
        }}
        {...props}
      />
    </MenuPrimitive.Portal>
  );
}

export interface DropdownMenuItemProps extends ComponentProps<typeof MenuPrimitive.Item> {
  variant?: "default" | "danger";
  /** Keyboard shortcut shown on the right. Display only; bind the key yourself. */
  shortcut?: string;
}

export function DropdownMenuItem({
  variant = "default",
  shortcut,
  className,
  children,
  ...props
}: DropdownMenuItemProps): JSX.Element {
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

export function DropdownMenuLabel({
  className,
  ...props
}: ComponentProps<typeof MenuPrimitive.Label>): JSX.Element {
  return <MenuPrimitive.Label className={cn(MENU_LABEL_CLASSES, className)} {...props} />;
}

export function DropdownMenuSeparator({
  className,
  ...props
}: ComponentProps<typeof MenuPrimitive.Separator>): JSX.Element {
  return <MenuPrimitive.Separator className={cn(MENU_SEPARATOR_CLASSES, className)} {...props} />;
}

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
