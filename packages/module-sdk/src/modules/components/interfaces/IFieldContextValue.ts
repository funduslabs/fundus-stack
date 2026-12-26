/** The ids and state of a `Field` that its form control picks up. */
export interface IFieldContextValue {
  /** The id of the form control. */
  readonly controlId: string;
  /** The id of the label. */
  readonly labelId: string;
  /** The id of the help text, if the field has one. */
  readonly descriptionId: string | undefined;
  /** The id of the error, if the field has one. */
  readonly errorId: string | undefined;
  /** The field shows an error. */
  readonly isInvalid: boolean;
  /** The field must be filled in. */
  readonly isRequired: boolean;
  /** The field cannot be changed. */
  readonly isDisabled: boolean;
}
