import type { KeyboardEvent, PointerEvent } from "react";

/** The handlers of the edge that changes the width of a drawer. */
export interface IDrawerResize {
  /** Starts dragging. */
  readonly onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  /** Moves the edge along. */
  readonly onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  /** Keeps the width once the edge is let go. */
  readonly onLostPointerCapture: () => void;
  /** Goes back to the first width. */
  readonly onDoubleClick: () => void;
  /** Moves the edge with the arrow keys. */
  readonly onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}
