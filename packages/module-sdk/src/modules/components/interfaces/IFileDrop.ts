import type { DragEvent } from "react";

/** The dropping of a file on an element (`useFileDrop`). */
export interface IFileDrop {
  /** Whether a file is held over the element. */
  readonly isOver: boolean;
  /** The handlers of the element. */
  readonly handlers: {
    /** Marks the element. */
    readonly onDragEnter: (event: DragEvent) => void;
    /** Marks the element. */
    readonly onDragOver: (event: DragEvent) => void;
    /** Unmarks the element once the file has left it and all its parts. */
    readonly onDragLeave: (event: DragEvent) => void;
    /** Takes the file. */
    readonly onDrop: (event: DragEvent) => void;
  };
}
