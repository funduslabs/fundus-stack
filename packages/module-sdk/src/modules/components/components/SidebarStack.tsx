import type { AnimationEvent, JSX } from "react";
import { SIDEBAR_STACK_ANIMATIONS } from "../constants/SIDEBAR_STACK_ANIMATIONS.ts";
import { SIDEBAR_STACK_LAYER_CLASSES } from "../constants/SIDEBAR_STACK_LAYER_CLASSES.ts";
import { useSidebarStackLeaving } from "../hooks/useSidebarStackLeaving.ts";
import type { ISidebarStackProps } from "../interfaces/ISidebarStackProps.ts";
import { cn } from "../services/cn.ts";

/**
 * The content of a `SidebarContent` as a navigation stack: when `level`
 * grows, the new content slides in from the right over the old one, which
 * moves a little to the left; when it shrinks, the other way round. Reduced
 * motion swaps the content at once.
 *
 * @param props See {@link ISidebarStackProps}.
 * @returns The current level, and the leaving one while it slides out.
 */
export function SidebarStack({ level, children }: ISidebarStackProps): JSX.Element {
  const [leaving, clearLeaving] = useSidebarStackLeaving(level, children);
  function handleAnimationEnd(event: AnimationEvent<HTMLDivElement>): void {
    if (event.target === event.currentTarget) clearLeaving();
  }
  return (
    <div data-slot="sidebar-stack" className="grid overflow-x-clip">
      {leaving && (
        <div
          key={`leaving-${leaving.level}`}
          aria-hidden="true"
          inert
          className={cn(
            SIDEBAR_STACK_LAYER_CLASSES,
            "pointer-events-none",
            SIDEBAR_STACK_ANIMATIONS[leaving.direction].out,
          )}
        >
          {leaving.content}
        </div>
      )}
      <div
        key={level}
        className={cn(SIDEBAR_STACK_LAYER_CLASSES, leaving && SIDEBAR_STACK_ANIMATIONS[leaving.direction].in)}
        onAnimationEnd={handleAnimationEnd}
      >
        {children}
      </div>
    </div>
  );
}
