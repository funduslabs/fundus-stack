import type { ChangeEvent, FocusEvent, ReactNode } from "react";

/** What `useFieldCheck` gives a `Field`. */
export interface ICheckedField {
  /** The message to show now, if any. */
  readonly message: ReactNode;
  /** Goes to the element of the field: the user left a control in it. */
  readonly handleBlur: (event: FocusEvent<HTMLDivElement>) => void;
  /** Goes to the element of the field: the user changed a control in it. */
  readonly handleChange: (event: ChangeEvent<HTMLDivElement>) => void;
}
