import type { ComponentProps } from "react";

/** Props of {@link Card}. */
export interface ICardProps extends ComponentProps<"div"> {
  /** `raised` (default) floats on the canvas, `outline` is flat, `sunken` is recessed. */
  readonly variant?: "raised" | "outline" | "sunken";
  /** Cut the top-right corner (ADR 0012), for cards that introduce a feature or product. */
  readonly isNotched?: boolean;
}
