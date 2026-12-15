import { type JSX, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { FLIP_TEXT_FLIPS } from "../constants/FLIP_TEXT_FLIPS.ts";
import type { IFlipTextProps } from "../interfaces/IFlipTextProps.ts";
import { cn } from "../services/cn.ts";

/**
 * A label that turns like a rotating number plate when its `value`
 * changes: old and new content are two sides of a box that rolls over its
 * horizontal axis, the old side turning away as the new one turns up from
 * below, or down from above for an earlier item of a list (`order`). For a short label that names what is selected, such as a product
 * switcher's. Reduced motion swaps the content at once; assistive
 * technology reads only the current side.
 */
export function FlipText({
  value,
  children = value,
  order,
  className,
  ...props
}: IFlipTextProps): JSX.Element {
  const [leaving, setLeaving] = useState<{
    content: ReactNode;
    turn: number;
    direction: keyof typeof FLIP_TEXT_FLIPS;
  }>();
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
  const face = "col-start-1 row-start-1 flex min-w-0 items-center gap-[inherit] backface-hidden";
  return (
    <span
      data-slot="flip-text"
      className={cn("inline-grid min-w-0 perspective-[16rem] transform-3d", className)}
      {...props}
    >
      {leaving && (
        <span
          key={`leaving-${leaving.turn}`}
          aria-hidden="true"
          className={cn(face, FLIP_TEXT_FLIPS[leaving.direction].out)}
          onAnimationEnd={() => setLeaving(undefined)}
        >
          {leaving.content}
        </span>
      )}
      <span
        key={`shown-${leaving?.turn ?? 0}`}
        className={cn(face, leaving && FLIP_TEXT_FLIPS[leaving.direction].in)}
      >
        {children}
      </span>
    </span>
  );
}
