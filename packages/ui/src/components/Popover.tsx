import { Popover as PopoverPrimitive } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { cn } from "../services/cn.ts";

/** The `Root` part of Radix, as `Popover`. */
export function Popover(props: ComponentProps<typeof PopoverPrimitive.Root>): JSX.Element {
  return <PopoverPrimitive.Root {...props} />;
}

/** The `Trigger` part of Radix, as `PopoverTrigger`. */
export function PopoverTrigger(props: ComponentProps<typeof PopoverPrimitive.Trigger>): JSX.Element {
  return <PopoverPrimitive.Trigger {...props} />;
}

/** The `Anchor` part of Radix, as `PopoverAnchor`. */
export function PopoverAnchor(props: ComponentProps<typeof PopoverPrimitive.Anchor>): JSX.Element {
  return <PopoverPrimitive.Anchor {...props} />;
}

/** The `Close` part of Radix, as `PopoverClose`. */
export function PopoverClose(props: ComponentProps<typeof PopoverPrimitive.Close>): JSX.Element {
  return <PopoverPrimitive.Close {...props} />;
}

/** Floating panel for rich, interactive content anchored to a trigger. */
export function PopoverContent({
  className,
  align = "center",
  sideOffset = 6,
  collisionPadding = 8,
  ...props
}: ComponentProps<typeof PopoverPrimitive.Content>): JSX.Element {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(
          "z-50 w-80 rounded-lg border border-border bg-surface-raised p-4 text-fg shadow-popover outline-none",
          "origin-(--radix-popover-content-transform-origin) data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out",
          className,
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}
