import type { HTMLAttributes } from "react";

/** How the row of a team or member takes part in dragging. */
export interface ITeamRowDrag {
  /** Whether the row can be dragged. */
  readonly isDraggable: boolean;
  /** Whether it is being dragged. */
  readonly isDragged: boolean;
  /** The attributes and handlers of the row's element. */
  readonly rowProps: HTMLAttributes<HTMLDivElement>;
}
