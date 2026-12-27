import { type PointerEvent, useEffect, useRef, useState } from "react";
import type { IHoverPopover } from "../interfaces/IHoverPopover.ts";

/** How long the mouse rests on the trigger until the popover opens. */
const OPEN_DELAY_MS = 200;
/** How long the mouse may be on neither the trigger nor the popover, on its way between them. */
const CLOSE_DELAY_MS = 200;

/**
 * A popover that opens on a click, tap or key as usual, and also while the
 * mouse is over its trigger or itself. Opened by the mouse it leaves the
 * focus where it is, and a click on the trigger keeps it open.
 *
 * @returns The props of its parts.
 */
export function useHoverPopover(): IHoverPopover {
  const [isOpen, setIsOpen] = useState(false);
  const isHovered = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const setHovered = (isOver: boolean) => (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || (isOpen && !isHovered.current)) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => {
        isHovered.current = true;
        setIsOpen(isOver);
      },
      isOver ? OPEN_DELAY_MS : CLOSE_DELAY_MS,
    );
  };
  return {
    root: {
      open: isOpen,
      onOpenChange: (isNowOpen) => {
        clearTimeout(timer.current);
        if (isNowOpen) isHovered.current = false;
        setIsOpen(isNowOpen);
      },
    },
    hover: { onPointerEnter: setHovered(true), onPointerLeave: setHovered(false) },
    onTriggerClick: (event) => {
      if (!isOpen || !isHovered.current) return;
      // Keeps the popover open, which the click would close.
      event.preventDefault();
      clearTimeout(timer.current);
      isHovered.current = false;
    },
    onAutoFocus: (event) => {
      if (isHovered.current) event.preventDefault();
    },
  };
}
