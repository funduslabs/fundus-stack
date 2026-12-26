import type { ComponentProps } from "react";

/** Props of {@link Spinner}. */
export interface ISpinnerProps extends Omit<ComponentProps<"svg">, "children"> {
  /**
   * Announced to screen readers. Leave empty when the surrounding element
   * already communicates the busy state (e.g. a loading button).
   */
  readonly label?: string;
}
