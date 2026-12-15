import { type ComponentProps, type ReactNode } from "react";

export interface IFieldProps extends Omit<ComponentProps<"div">, "children"> {
  readonly label: ReactNode;
  /** Help text below the control. */
  readonly description?: ReactNode;
  /** Validation message. Marks the control as invalid. */
  readonly error?: ReactNode;
  readonly required?: boolean;
  readonly disabled?: boolean;
  /** Hide the label visually; it stays available to screen readers. */
  readonly isLabelHidden?: boolean;
  /**
   * `vertical`: label above the control (inputs, selects).
   * `horizontal`: control and label side by side (checkboxes, switches).
   */
  readonly orientation?: "vertical" | "horizontal";
  /** For `horizontal`: put the control before (`start`) or after (`end`) the label. */
  readonly controlPlacement?: "start" | "end";
  /** Id of the control. Generated when omitted. */
  readonly controlId?: string;
  readonly children: ReactNode;
}
