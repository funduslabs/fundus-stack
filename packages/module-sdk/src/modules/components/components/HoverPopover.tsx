import { type JSX, useId } from "react";
import { useHoverPopover } from "../hooks/useHoverPopover.ts";
import type { IHoverPopoverProps } from "../interfaces/IHoverPopoverProps.ts";
import { cn } from "../services/cn.ts";
import { keepScrollEvent } from "../services/keepScrollEvent.ts";
import { Popover, PopoverContent, PopoverTrigger } from "./Popover.tsx";

/**
 * A panel with details that opens while the mouse is over its trigger, and
 * on a click, a tap or by keyboard. The mouse can move into it, e.g. to
 * scroll. For more than the few words that fit a `Tooltip`.
 *
 * @param props See {@link IHoverPopoverProps}.
 * @returns The trigger and, while open, the panel.
 */
export function HoverPopover(props: IHoverPopoverProps): JSX.Element {
  const { trigger, title, children, side = "bottom", align = "start", className } = props;
  const titleId = useId();
  const { root, hover, onTriggerClick, onAutoFocus } = useHoverPopover();
  return (
    <Popover {...root}>
      <PopoverTrigger asChild onClick={onTriggerClick} {...hover}>
        {trigger}
      </PopoverTrigger>
      <PopoverContent
        side={side}
        align={align}
        aria-labelledby={titleId}
        className={cn("flex w-96 max-w-[calc(100vw-1rem)] flex-col p-0", className)}
        onOpenAutoFocus={onAutoFocus}
        onCloseAutoFocus={onAutoFocus}
        {...hover}
      >
        <p id={titleId} className="border-b border-border px-4 py-3 text-base font-medium">
          {title}
        </p>
        <section
          aria-labelledby={titleId}
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a keyboard can scroll it (WCAG 2.1.1)
          tabIndex={0}
          // So that it scrolls inside a dialog, which blocks scrolling outside of it.
          onWheel={keepScrollEvent}
          onTouchMove={keepScrollEvent}
          className="max-h-80 overflow-y-auto rounded-b-lg px-4 py-3 focus-ring-inset"
        >
          {children}
        </section>
      </PopoverContent>
    </Popover>
  );
}
