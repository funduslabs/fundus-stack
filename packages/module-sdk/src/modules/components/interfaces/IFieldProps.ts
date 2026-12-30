import { type ComponentProps, type ReactNode } from "react";

/** Props of {@link Field}. */
export interface IFieldProps extends Omit<ComponentProps<"div">, "children"> {
  /** The label of the control. */
  readonly label: ReactNode;
  /** Help text below the control. */
  readonly description?: ReactNode;
  /** For `vertical`: puts the help text directly below the label, above the control, to be read before choosing. */
  readonly isDescriptionFirst?: boolean;
  /** An `InfoPopover` beside the control (beside the label for `horizontal`), for what most people need not read. */
  readonly info?: ReactNode;
  /**
   * What is wrong with the current entry, or nothing: pass it on every render, the field decides when to show
   * it. It shows once the user leaves the field after typing or submits the `Form`, and goes as soon as the
   * entry is right. An empty field nobody typed in waits for the submission.
   */
  readonly problem?: ReactNode;
  /** The required entry is missing: a `problem` with the shared text "Fill in this field.". */
  readonly isMissing?: boolean;
  /** A message that shows at once, e.g. why the server refused the entry; for own checks use `problem`. */
  readonly error?: ReactNode;
  /** The control must be filled in; marks the label and the control. */
  readonly required?: boolean;
  /** Disables the control and dims the label. */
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
  /** The form control, e.g. an `Input`. */
  readonly children: ReactNode;
}
