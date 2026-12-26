import type { ReactNode } from "react";
import type { FLIP_TEXT_FLIPS } from "../constants/FLIP_TEXT_FLIPS.ts";

/** The side of a `FlipText` that turns away. */
export interface IFlipLeaving {
  /** What the side showed. */
  readonly content: ReactNode;
  /** Counts the turns, so each one renders fresh. */
  readonly turn: number;
  /** Whether the box rolls up (to a later item) or down (to an earlier one). */
  readonly direction: keyof typeof FLIP_TEXT_FLIPS;
}
