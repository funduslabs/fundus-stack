import type { JSX } from "react";
import { FLIP_TEXT_FACE_CLASSES } from "../constants/FLIP_TEXT_FACE_CLASSES.ts";
import { FLIP_TEXT_FLIPS } from "../constants/FLIP_TEXT_FLIPS.ts";
import type { IFlipTextProps } from "../interfaces/IFlipTextProps.ts";
import { useFlip } from "../hooks/useFlip.ts";
import { cn } from "../services/cn.ts";

/**
 * A label that turns like a rotating number plate when its `value`
 * changes: old and new content are two sides of a box that rolls over its
 * horizontal axis, the old side turning away as the new one turns up from
 * below, or down from above for an earlier item of a list (`order`). For a short label that names what is selected, such as a product
 * switcher's. Reduced motion swaps the content at once; assistive
 * technology reads only the current side.
 *
 * @param props See {@link IFlipTextProps}.
 * @returns The box, turning while the value changes.
 */
export function FlipText({
  value,
  children = value,
  order,
  className,
  ...props
}: IFlipTextProps): JSX.Element {
  const [leaving, clearLeaving] = useFlip(value, children, order);
  function handleAnimationEnd(): void {
    clearLeaving();
  }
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
          className={cn(FLIP_TEXT_FACE_CLASSES, FLIP_TEXT_FLIPS[leaving.direction].out)}
          onAnimationEnd={handleAnimationEnd}
        >
          {leaving.content}
        </span>
      )}
      <span
        key={`shown-${leaving?.turn ?? 0}`}
        className={cn(FLIP_TEXT_FACE_CLASSES, leaving && FLIP_TEXT_FLIPS[leaving.direction].in)}
      >
        {children}
      </span>
    </span>
  );
}
