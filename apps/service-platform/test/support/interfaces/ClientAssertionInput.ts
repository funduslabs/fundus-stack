/**
 * A client assertion a scenario signs.
 */
export interface ClientAssertionInput {
  /** Alias of the application. */
  readonly application: string;
  /** Alias of the tenant. */
  readonly tenant: string;
  /** The claim or property that differs from a valid assertion. */
  readonly override?: { readonly name: string; readonly value: string };
}
