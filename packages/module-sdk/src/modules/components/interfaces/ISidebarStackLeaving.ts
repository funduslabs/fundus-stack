import type { ReactNode } from "react";
import type { SIDEBAR_STACK_ANIMATIONS } from "../constants/SIDEBAR_STACK_ANIMATIONS.ts";

/** The level of a `SidebarStack` that slides out. */
export interface ISidebarStackLeaving {
  /** Its level. */
  readonly level: number;
  /** What it showed. */
  readonly content: ReactNode;
  /** Whether a new level was pushed on top or this one popped. */
  readonly direction: keyof typeof SIDEBAR_STACK_ANIMATIONS;
}
