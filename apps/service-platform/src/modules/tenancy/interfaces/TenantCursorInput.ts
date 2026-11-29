/**
 * A decoded cursor and the parameter it came from.
 */
export interface TenantCursorInput {
  /** The decoded values. */
  readonly values: readonly unknown[];
  /** `page[after]` or `page[before]`. */
  readonly parameter: string;
}
