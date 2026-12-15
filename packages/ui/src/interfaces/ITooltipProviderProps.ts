import { type ReactNode } from "react";

export interface ITooltipProviderProps {
  children: ReactNode;
  /** Hover delay before the first tooltip opens, in ms. */
  delayDuration?: number;
}
