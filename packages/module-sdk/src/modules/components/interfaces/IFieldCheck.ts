/** What a `Field` knows at one moment about its entry. */
export interface IFieldCheck {
  /** How often the form was submitted; `undefined` outside a `Form`. */
  readonly submitCount: number | undefined;
  /** Whether the entry has a problem. */
  readonly hasProblem: boolean;
  /** Whether there is an `error`, e.g. a refusal of the server. */
  readonly hasError: boolean;
}
