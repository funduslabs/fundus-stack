import { Popover as PopoverPrimitive } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { useNeverRecordMark } from "../../recording/hooks/useNeverRecordMark.ts";
import { cn } from "../services/cn.ts";

/**
 * Holds the open state of a popover; renders the Radix `Popover.Root`.
 *
 * @param props The props of the Radix `Popover.Root`, passed on.
 * @returns The root of the popover.
 */
export function Popover(props: ComponentProps<typeof PopoverPrimitive.Root>): JSX.Element {
  return <PopoverPrimitive.Root {...props} />;
}

/**
 * Opens the popover when clicked; renders the Radix `Popover.Trigger`.
 *
 * @param props The props of the Radix `Popover.Trigger`, passed on.
 * @returns The trigger.
 */
export function PopoverTrigger(props: ComponentProps<typeof PopoverPrimitive.Trigger>): JSX.Element {
  return <PopoverPrimitive.Trigger {...props} />;
}

/**
 * Places the popover against another element than its trigger; renders the Radix `Popover.Anchor`.
 *
 * @param props The props of the Radix `Popover.Anchor`, passed on.
 * @returns The anchor.
 */
export function PopoverAnchor(props: ComponentProps<typeof PopoverPrimitive.Anchor>): JSX.Element {
  return <PopoverPrimitive.Anchor {...props} />;
}

/**
 * Closes the popover when clicked; renders the Radix `Popover.Close`.
 *
 * @param props The props of the Radix `Popover.Close`, passed on.
 * @returns The close control.
 */
export function PopoverClose(props: ComponentProps<typeof PopoverPrimitive.Close>): JSX.Element {
  return <PopoverPrimitive.Close {...props} />;
}

/**
 * Floating panel for rich, interactive content anchored to a trigger.
 *
 * @param props The props of the Radix `Popover.Content`, passed on; centred, 6 pixels from the trigger by
 * default.
 * @returns The panel, in a portal.
 */
export function PopoverContent({
  className,
  align = "center",
  sideOffset = 6,
  collisionPadding = 8,
  ...props
}: ComponentProps<typeof PopoverPrimitive.Content>): JSX.Element {
  const neverRecordMark = useNeverRecordMark();
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        {...neverRecordMark}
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
