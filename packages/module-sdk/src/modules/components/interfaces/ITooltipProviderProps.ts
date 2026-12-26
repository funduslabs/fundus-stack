import { type ReactNode } from "react";

/** Props of {@link TooltipProvider}. */
export interface ITooltipProviderProps {
  /** The part of the page whose tooltips share the delay. */
  readonly children: ReactNode;
  /** Hover delay before the first tooltip opens, in ms. */
  readonly delayDuration?: number;
}
