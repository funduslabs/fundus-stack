import { type ComponentProps, type ReactNode } from "react";

export interface IFieldProps extends Omit<ComponentProps<"div">, "children"> {
  label: ReactNode;
  /** Help text below the control. */
  description?: ReactNode;
  /** Validation message. Marks the control as invalid. */
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  /** Hide the label visually; it stays available to screen readers. */
  isLabelHidden?: boolean;
  /**
   * `vertical`: label above the control (inputs, selects).
   * `horizontal`: control and label side by side (checkboxes, switches).
   */
  orientation?: "vertical" | "horizontal";
  /** For `horizontal`: put the control before (`start`) or after (`end`) the label. */
  controlPlacement?: "start" | "end";
  /** Id of the control. Generated when omitted. */
  controlId?: string;
  children: ReactNode;
}
