import { type AriaAttributes } from "react";

/** The props a form control takes from the surrounding `Field`. */
export interface IFieldControlProps {
  /** Id of the control, which the label points to. */
  readonly id?: string | undefined;
  /** Ids of the help text and the error. */
  readonly "aria-describedby"?: string | undefined;
  /** Id of the label. */
  readonly "aria-labelledby"?: string | undefined;
  /** Marks the control as invalid while the field shows an error. */
  readonly "aria-invalid"?: AriaAttributes["aria-invalid"];
  /** The control must be filled in. */
  readonly required?: boolean | undefined;
  /** The control cannot be changed. */
  readonly disabled?: boolean | undefined;
}
