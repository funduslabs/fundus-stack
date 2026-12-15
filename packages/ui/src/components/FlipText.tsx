import { type ComponentProps, type JSX, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { cn } from "../services/cn.ts";

export interface FlipTextProps extends Omit<ComponentProps<"span">, "children"> {
  /** What is shown, e.g. the selected product's name. When it changes, the box turns. */
  value: string;
  /** The content of the box's front, e.g. the name with a chevron; `value` by default. */
  children?: ReactNode;
  /**
   * Where `value` stands in the list it was picked from. The box rolls
   * towards it: a later item turns up from below, an earlier one down from
   * above. Without it, the box always turns up from below.
   */
  order?: number;
}

const flips = {
  up: { in: "animate-flip-in", out: "animate-flip-out" },
  down: { in: "animate-flip-in-down", out: "animate-flip-out-down" },
} as const;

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
}: FlipTextProps): JSX.Element {
  const [leaving, setLeaving] = useState<{
    content: ReactNode;
    turn: number;
    direction: keyof typeof flips;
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
          className={cn(face, flips[leaving.direction].out)}
          onAnimationEnd={() => setLeaving(undefined)}
        >
          {leaving.content}
        </span>
      )}
      <span key={`shown-${leaving?.turn ?? 0}`} className={cn(face, leaving && flips[leaving.direction].in)}>
        {children}
      </span>
    </span>
  );
}
