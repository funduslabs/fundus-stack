/**
 * A product credential a `Given` step gets.
 */
export interface ProductCredentialInput {
  /** Product slug; it becomes the principal's alias. */
  readonly product: string;
  /** Alias of the organization the credential is for. */
  readonly tenant: string;
}
