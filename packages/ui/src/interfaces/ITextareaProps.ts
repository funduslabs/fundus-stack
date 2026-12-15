import type { ComponentProps } from "react";

export interface ITextareaProps extends ComponentProps<"textarea"> {
  /** Grow with the content instead of scrolling (CSS `field-sizing`). */
  readonly shouldAutoResize?: boolean;
}
