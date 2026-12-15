import type { IFieldContextValue } from "./IFieldContextValue.ts";
import type { IFieldProps } from "./IFieldProps.ts";

/** Props of the label and the messages of a `Field`. */
export interface IFieldPartsProps {
  /** The props of the field. */
  readonly field: IFieldProps;
  /** The ids and state of the field. */
  readonly context: IFieldContextValue;
}
