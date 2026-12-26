import type { ComponentProps } from "react";

/** Props of {@link Textarea}. */
export interface ITextareaProps extends ComponentProps<"textarea"> {
  /** Grow with the content instead of scrolling (CSS `field-sizing`). */
  readonly shouldAutoResize?: boolean;
}
