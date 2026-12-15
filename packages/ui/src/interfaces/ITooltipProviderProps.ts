import { type ReactNode } from "react";

export interface ITooltipProviderProps {
  readonly children: ReactNode;
  /** Hover delay before the first tooltip opens, in ms. */
  readonly delayDuration?: number;
}
