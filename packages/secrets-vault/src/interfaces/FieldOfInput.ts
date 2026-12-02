/**
 * Which field of a secret's data to pick.
 */
export interface FieldOfInput {
  /** The secret's fields. */
  readonly data: Readonly<Record<string, string>>;
  /** The field. */
  readonly field: string;
  /** The reference, named in the error. */
  readonly subject: string;
}
