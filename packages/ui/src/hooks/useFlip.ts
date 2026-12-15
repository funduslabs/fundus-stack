import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import type { IFlipLeaving } from "../interfaces/IFlipLeaving.ts";

/**
 * The side of a `FlipText` that turns away once `value` changes, until its
 * animation ends.
 *
 * @param value Identifies what is shown.
 * @param children What is shown.
 * @param order The position of `value` in its list, which picks the direction.
 * @returns The leaving side, if any, and the function that drops it.
 */
export function useFlip(
  value: string,
  children: ReactNode,
  order: number | undefined,
): readonly [IFlipLeaving | undefined, () => void] {
  const [leaving, setLeaving] = useState<IFlipLeaving>();
  const shown = useRef({ value, children, order });
  const turns = useRef(0);
  // Before the browser paints the new side: the old one, as last shown, turns away.
  useLayoutEffect(() => {
    if (shown.current.value === value) return;
    turns.current += 1;
    const before = shown.current.order;
    const direction = order !== undefined && before !== undefined && order < before ? "down" : "up";
    setLeaving({ content: shown.current.children, turn: turns.current, direction });
  }, [value, order]);
  // After the one above, so it still sees the side before.
  useLayoutEffect(() => {
    shown.current = { value, children, order };
  });
  return [leaving, () => setLeaving(undefined)];
}
