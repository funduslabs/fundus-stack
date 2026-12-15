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

/** The `Root` part of Radix, as `ContextMenu`. */
export function ContextMenu(props: ComponentProps<typeof MenuPrimitive.Root>): JSX.Element {
  return <MenuPrimitive.Root {...props} />;
}

/** The `Trigger` part of Radix, as `ContextMenuTrigger`. */
export function ContextMenuTrigger(props: ComponentProps<typeof MenuPrimitive.Trigger>): JSX.Element {
  return <MenuPrimitive.Trigger {...props} />;
}

/** The `Group` part of Radix, as `ContextMenuGroup`. */
export function ContextMenuGroup(props: ComponentProps<typeof MenuPrimitive.Group>): JSX.Element {
  return <MenuPrimitive.Group {...props} />;
}

/** The `Sub` part of Radix, as `ContextMenuSub`. */
export function ContextMenuSub(props: ComponentProps<typeof MenuPrimitive.Sub>): JSX.Element {
  return <MenuPrimitive.Sub {...props} />;
}

/** The `RadioGroup` part of Radix, as `ContextMenuRadioGroup`. */
export function ContextMenuRadioGroup(props: ComponentProps<typeof MenuPrimitive.RadioGroup>): JSX.Element {
  return <MenuPrimitive.RadioGroup {...props} />;
}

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

export function ContextMenuLabel({
  className,
  ...props
}: ComponentProps<typeof MenuPrimitive.Label>): JSX.Element {
  return <MenuPrimitive.Label className={cn(MENU_LABEL_CLASSES, className)} {...props} />;
}

export function ContextMenuSeparator({
  className,
  ...props
}: ComponentProps<typeof MenuPrimitive.Separator>): JSX.Element {
  return <MenuPrimitive.Separator className={cn(MENU_SEPARATOR_CLASSES, className)} {...props} />;
}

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
