import { Check, ChevronRight } from "lucide-react";
import { DropdownMenu as MenuPrimitive } from "radix-ui";
import { type ComponentProps, type JSX, useRef } from "react";
import { cn } from "../lib/cn.ts";
import {
  menuContentClasses,
  menuDangerItemClasses,
  menuItemClasses,
  menuLabelClasses,
  menuSeparatorClasses,
  menuShortcutClasses,
} from "./menu.ts";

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
          menuContentClasses,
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
      className={cn(menuItemClasses, variant === "danger" && menuDangerItemClasses, className)}
      {...props}
    >
      {children}
      {shortcut && <span className={menuShortcutClasses}>{shortcut}</span>}
    </MenuPrimitive.Item>
  );
}

export function DropdownMenuCheckboxItem({
  className,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.CheckboxItem>): JSX.Element {
  return (
    <MenuPrimitive.CheckboxItem className={cn(menuItemClasses, "pl-8", className)} {...props}>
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
    <MenuPrimitive.RadioItem className={cn(menuItemClasses, "pl-8", className)} {...props}>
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
  return <MenuPrimitive.Label className={cn(menuLabelClasses, className)} {...props} />;
}

export function DropdownMenuSeparator({
  className,
  ...props
}: ComponentProps<typeof MenuPrimitive.Separator>): JSX.Element {
  return <MenuPrimitive.Separator className={cn(menuSeparatorClasses, className)} {...props} />;
}

export function DropdownMenuSubTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.SubTrigger>): JSX.Element {
  return (
    <MenuPrimitive.SubTrigger
      className={cn(menuItemClasses, "data-[state=open]:bg-hover", className)}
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
      <MenuPrimitive.SubContent className={cn(menuContentClasses, className)} {...props} />
    </MenuPrimitive.Portal>
  );
}
