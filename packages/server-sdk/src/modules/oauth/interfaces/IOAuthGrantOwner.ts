/**
 * The person a connection belongs to. Their tenant and principal are bound
 * to the `state` and to every token ciphertext, so neither works for
 * another person.
 */
export interface IOAuthGrantOwner {
  /** The person's tenant. */
  readonly tenantId: string;
  /** The person's principal id. */
  readonly principalId: string;
}
