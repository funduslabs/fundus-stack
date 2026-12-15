import { ScrollArea as ScrollAreaPrimitive } from "radix-ui";
import type { ComponentProps, JSX } from "react";
import { cn } from "../services/cn.ts";

/**
 * A scroll container with slim, overlay scrollbars that look the same on every OS.
 *
 * @param props The props of the Radix `ScrollArea.Root`, passed on.
 * @returns The scroll container.
 */
export function ScrollArea({
  className,
  children,
  ...props
}: ComponentProps<typeof ScrollAreaPrimitive.Root>): JSX.Element {
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn("relative overflow-hidden", className)}
      {...props}
    >
      {/* Focusable, so a keyboard can scroll it (WCAG 2.1.1). */}
      <ScrollAreaPrimitive.Viewport tabIndex={0} className="size-full rounded-[inherit] focus-ring-inset">
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar orientation="vertical" />
      <ScrollBar orientation="horizontal" />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  );
}

function ScrollBar({
  orientation,
  className,
  ...props
}: ComponentProps<typeof ScrollAreaPrimitive.Scrollbar>) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      orientation={orientation}
      className={cn(
        "flex touch-none p-0.5 transition-colors select-none",
        orientation === "vertical" ? "h-full w-2.5" : "h-2.5 flex-col",
        className,
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb className="relative flex-1 rounded-full bg-border-strong hover:bg-fg-subtle" />
    </ScrollAreaPrimitive.Scrollbar>
  );
}
