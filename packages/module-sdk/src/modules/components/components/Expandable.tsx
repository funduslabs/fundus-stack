import { type JSX, type TransitionEvent, useState } from "react";
import type { IExpandableProps } from "../interfaces/IExpandableProps.ts";
import { cn } from "../services/cn.ts";

/**
 * Content that unfolds and folds away in height, such as the items below an entry of a tree. What stands beside the
 * content, such as the lines of the tree, is not cut off.
 *
 * @param props See {@link IExpandableProps}.
 * @returns The content, or nothing once it is folded away.
 */
export function Expandable({ isOpen, className, children }: IExpandableProps): JSX.Element | null {
  const [isMounted, setIsMounted] = useState(isOpen);
  if (isOpen && !isMounted) setIsMounted(true);
  if (!isOpen && !isMounted) return null;
  function handleTransitionEnd(event: TransitionEvent<HTMLDivElement>): void {
    if (event.target === event.currentTarget && !isOpen) setIsMounted(false);
  }
  return (
    <div
      data-slot="expandable"
      data-state={isOpen ? "open" : "closed"}
      inert={!isOpen}
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-200 ease-snappy starting:grid-rows-[0fr] starting:opacity-0",
        isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
      )}
      onTransitionEnd={handleTransitionEnd}
    >
      <div className="min-h-0 overflow-y-clip">
        <div className={className}>{children}</div>
      </div>
    </div>
  );
}
