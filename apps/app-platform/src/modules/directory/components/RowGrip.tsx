import { cn, NavigationIcon } from "@fundusstack/module-sdk/components";
import { GripVertical } from "lucide-react";
import type { JSX } from "react";
import type { IRowGripProps } from "../interfaces/IRowGripProps.ts";

/**
 * The icon of a row in the tree of teams. While the pointer is on a row that can be dragged, it is a grip.
 *
 * @param props The icon and whether the row can be dragged.
 * @returns The icon.
 */
export function RowGrip({ icon, isDraggable }: IRowGripProps): JSX.Element {
  return (
    <span
      className={cn("me-1 shrink-0 text-fg-muted [&_svg]:size-4", {
        "relative z-1 cursor-grab": isDraggable,
      })}
    >
      <span className={cn("block", { "group-hover/row:hidden": isDraggable })}>
        <NavigationIcon name={icon} />
      </span>
      {isDraggable && <GripVertical aria-hidden="true" className="hidden group-hover/row:block" />}
    </span>
  );
}
