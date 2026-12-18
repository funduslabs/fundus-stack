/**
 * One problem a schema found in a request, as zod and every Standard
 * Schema report it.
 */
export interface IValidationIssue {
  /** What is wrong, shown as `detail`. */
  readonly message: string;
  /** Where in the validated value; the first key names a parameter or header. */
  readonly path?: readonly (PropertyKey | { readonly key: PropertyKey })[] | undefined;
}
