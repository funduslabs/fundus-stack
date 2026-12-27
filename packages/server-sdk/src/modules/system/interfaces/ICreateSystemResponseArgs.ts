/**
 * A response of health or version: its status and JSON:API document,
 * either one resource (`data`) or errors.
 */
export interface ICreateSystemResponseArgs {
  /** HTTP status. */
  readonly status: number;
  /** The JSON:API document. */
  readonly body:
    | { readonly data: Readonly<Record<string, unknown>> }
    | {
        readonly errors: readonly Readonly<Record<string, unknown>>[];
        readonly meta: Readonly<Record<string, unknown>>;
      };
}
